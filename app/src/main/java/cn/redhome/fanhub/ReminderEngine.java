package cn.redhome.fanhub;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.webkit.JavascriptInterface;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public final class ReminderEngine {
    private static final String ALARM_ACTION = "cn.redhome.fanhub.MATCH_REMINDER";
    private static final String CONFIG = "config";
    private static final long DAY = 86400000;
    private static final String GOAL_CHANNEL = "south1900_goal_v1";
    private static final String GOAL_STATES = "goal_states_v1";
    private static final String KICKOFF_CHANNEL = "south1900_kickoff_v1";
    private static final Object LOCK = new Object();
    private static final int MAX_JSON = 100000;
    private static final int MAX_MATCHES = 120;
    private static final long MINUTE = 60000;
    private static final int PERMISSION_REQUEST = 1900;
    private static final String PREFS = "south1900_reminders_v1";
    private static final String RESULT_CHANNEL = "south1900_result_v1";
    private static final int RESULT_JOB = 190011;
    private static final String SENT = "sent";
    private static volatile boolean foreground;
    private final Activity activity;
    private final Context context;

    public static void setForeground(boolean z) {
        foreground = z;
    }

    public ReminderEngine(Activity activity) {
        this.activity = activity;
        this.context = activity.getApplicationContext();
        restore();
    }

    @JavascriptInterface
    public void sync(String str) {
        if (str == null || str.length() > MAX_JSON) {
            return;
        }
        try {
            Config configFrom = Config.from(new JSONObject(str));
            synchronized (LOCK) {
                Config config = read(this.context);
                String string = configFrom.toJson().toString();
                if (string.equals(prefs(this.context).getString(CONFIG, ""))) {
                    return;
                }
                if (prefs(this.context).edit().putString(CONFIG, string).commit()) {
                    cancelAlarms(this.context, config);
                    pruneGoalStates(this.context, config, configFrom);
                    reconcile(this.context, configFrom);
                }
            }
        } catch (Exception e) {
        }
    }

    @JavascriptInterface
    public void liveSnapshot(String str) {
        if (str == null || str.length() > 512000) {
            return;
        }
        try {
            JSONObject jSONObject = new JSONObject(str);
            synchronized (LOCK) {
                Config config = read(this.context);
                if (config.enabled && (config.goalsEnabled || config.resultsEnabled)) {
                    long jOptLong = jSONObject.optLong("matchID", 0L);
                    for (Match match : config.matches.values()) {
                        if (jOptLong > 0 && match.openLigaId == jOptLong) {
                            processSnapshot(this.context, config, match, jSONObject, System.currentTimeMillis());
                            break;
                        }
                    }
                }
            }
        } catch (Exception e) {
        }
    }

    @JavascriptInterface
    public boolean notificationsEnabled() {
        return permitted(this.context);
    }

    @JavascriptInterface
    public void requestPermission() {
        this.activity.runOnUiThread(new Runnable() { // from class: cn.redhome.fanhub.ReminderEngine$$ExternalSyntheticLambda0
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m12lambda$0$cnredhomefanhubReminderEngine();
            }
        });
    }

    /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-ReminderEngine, reason: not valid java name */
    /* synthetic */ void m12lambda$0$cnredhomefanhubReminderEngine() {
        if (this.activity.isFinishing() || this.activity.isDestroyed()) {
            return;
        }
        if (Build.VERSION.SDK_INT >= 33 && this.activity.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
            this.activity.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, PERMISSION_REQUEST);
            return;
        }
        if (!permitted(this.context)) {
            Intent intent = new Intent("android.settings.APP_NOTIFICATION_SETTINGS");
            intent.putExtra("android.provider.extra.APP_PACKAGE", this.activity.getPackageName());
            try {
                this.activity.startActivity(intent);
                return;
            } catch (Exception e) {
                return;
            }
        }
        restore();
    }

    public void restore() {
        restore(this.context);
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static void restore(Context context) {
        synchronized (LOCK) {
            reconcile(context, read(context));
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, 0);
    }

    private static boolean permitted(Context context) {
        NotificationManager notificationManager = (NotificationManager) context.getSystemService(NotificationManager.class);
        if (notificationManager == null || !notificationManager.areNotificationsEnabled()) {
            return false;
        }
        return Build.VERSION.SDK_INT < 33 || context.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == 0;
    }

    private static void channels(Context context) {
        NotificationManager notificationManager = (NotificationManager) context.getSystemService(NotificationManager.class);
        if (notificationManager == null) {
            return;
        }
        NotificationChannel notificationChannel = new NotificationChannel(KICKOFF_CHANNEL, "开赛提醒", 3);
        notificationChannel.setDescription("关注比赛的赛前提醒；受系统省电策略影响，可能延后。");
        NotificationChannel notificationChannel2 = new NotificationChannel(RESULT_CHANNEL, "完场比分", 3);
        notificationChannel2.setDescription("联网后检查公开比赛数据，发现确认完场时提醒；不是实时服务器推送。");
        NotificationChannel notificationChannel3 = new NotificationChannel(GOAL_CHANNEL, "进球动态", 3);
        notificationChannel3.setDescription("前台比赛更新或后台约每15分钟检查公开 OpenLigaDB 社区数据；可能延迟，不是实时推送。");
        notificationManager.createNotificationChannel(notificationChannel);
        notificationManager.createNotificationChannel(notificationChannel2);
        notificationManager.createNotificationChannel(notificationChannel3);
    }

    private static final class Match {
        final String away;
        final String competition;
        final boolean finished;
        final String home;
        final String id;
        final long kickoff;
        final long openLigaId;

        Match(JSONObject jSONObject) throws Exception {
            this.id = ReminderEngine.requireText(jSONObject, "id", 240);
            this.home = ReminderEngine.requireText(jSONObject, "home", 100);
            this.away = ReminderEngine.requireText(jSONObject, "away", 100);
            this.competition = ReminderEngine.clean(jSONObject.optString("competition", ""), 60);
            Object objOpt = jSONObject.opt("kickoff");
            if (objOpt instanceof Number) {
                this.kickoff = ((Number) objOpt).longValue();
            } else {
                if (!(objOpt instanceof String)) {
                    throw new IllegalArgumentException("kickoff");
                }
                this.kickoff = Instant.parse((String) objOpt).toEpochMilli();
            }
            if (this.kickoff < 946684800000L || this.kickoff > 4102444800000L) {
                throw new IllegalArgumentException("kickoff range");
            }
            long j = 0;
            long jOptLong = jSONObject.optLong("openLigaId", 0L);
            if (jOptLong > 0 && jOptLong <= 2147483647L) {
                j = jOptLong;
            }
            this.openLigaId = j;
            this.finished = jSONObject.optBoolean("finished", false);
        }

        JSONObject toJson() throws Exception {
            return new JSONObject().put("id", this.id).put("home", this.home).put("away", this.away).put("competition", this.competition).put("kickoff", this.kickoff).put("openLigaId", this.openLigaId).put("finished", this.finished);
        }
    }

    private static final class Config {
        final boolean enabled;
        final boolean goalsEnabled;
        final Map<String, Match> matches;
        final int minutes;
        final boolean resultsEnabled;

        Config(boolean z, boolean z2, boolean z3, int i, Map<String, Match> map) {
            this.enabled = z;
            this.resultsEnabled = z2;
            this.goalsEnabled = z3;
            this.minutes = i;
            this.matches = map;
        }

        static Config from(JSONObject jSONObject) throws Exception {
            JSONArray jSONArrayOptJSONArray = jSONObject.optJSONArray("matches");
            if (jSONArrayOptJSONArray == null || jSONArrayOptJSONArray.length() > ReminderEngine.MAX_MATCHES || !jSONObject.has("enabled")) {
                throw new IllegalArgumentException(ReminderEngine.CONFIG);
            }
            LinkedHashMap linkedHashMap = new LinkedHashMap();
            for (int i = 0; i < jSONArrayOptJSONArray.length(); i++) {
                Match match = new Match(jSONArrayOptJSONArray.getJSONObject(i));
                if (linkedHashMap.put(match.id, match) != null) {
                    throw new IllegalArgumentException("duplicate match");
                }
            }
            return new Config(jSONObject.optBoolean("enabled", false), jSONObject.optBoolean("resultsEnabled", true), jSONObject.optBoolean("goalsEnabled", false), Math.max(5, Math.min(1440, jSONObject.optInt("minutes", 30))), linkedHashMap);
        }

        JSONObject toJson() throws Exception {
            JSONArray jSONArray = new JSONArray();
            Iterator<Match> it = this.matches.values().iterator();
            while (it.hasNext()) {
                jSONArray.put(it.next().toJson());
            }
            return new JSONObject().put("enabled", this.enabled).put("resultsEnabled", this.resultsEnabled).put("goalsEnabled", this.goalsEnabled).put("minutes", this.minutes).put("matches", jSONArray);
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static String requireText(JSONObject jSONObject, String str, int i) {
        String strClean = clean(jSONObject.optString(str, ""), i);
        if (strClean.isEmpty()) {
            throw new IllegalArgumentException(str);
        }
        return strClean;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static String clean(String str, int i) {
        String strTrim = str.replaceAll("[\\p{Cntrl}]", " ").trim();
        return strTrim.length() > i ? strTrim.substring(0, i) : strTrim;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static Config read(Context context) {
        try {
            return Config.from(new JSONObject(prefs(context).getString(CONFIG, "{}")));
        } catch (Exception e) {
            return new Config(false, true, false, 30, new LinkedHashMap());
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static String kickoffKey(Match match) {
        return "kickoff:" + match.id + ":" + match.kickoff;
    }

    private static String resultKey(Match match) {
        return "result:" + match.openLigaId;
    }

    private static Set<String> sent(Context context) {
        return new HashSet(prefs(context).getStringSet(SENT, new HashSet()));
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static boolean alreadySent(Context context, String str) {
        return sent(context).contains(str);
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static void saveSent(Context context, String str) {
        Set<String> setSent = sent(context);
        setSent.add(str);
        if (setSent.size() > 1024) {
            HashSet hashSet = new HashSet();
            for (Match match : read(context).matches.values()) {
                hashSet.add(kickoffKey(match));
                hashSet.add(resultKey(match));
            }
            setSent.retainAll(hashSet);
        }
        prefs(context).edit().putStringSet(SENT, setSent).commit();
    }

    private static PendingIntent alarmIntent(Context context, String str, int i) {
        Intent intent = new Intent(context, (Class<?>) AlarmReceiver.class);
        intent.setAction(ALARM_ACTION);
        intent.setData(new Uri.Builder().scheme("south1900").authority("reminder").appendPath(str).build());
        intent.putExtra("matchId", str);
        return PendingIntent.getBroadcast(context, 0, intent, 67108864 | i);
    }

    private static void cancelAlarms(Context context, Config config) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(AlarmManager.class);
        if (alarmManager == null) {
            return;
        }
        Iterator<String> it = config.matches.keySet().iterator();
        while (it.hasNext()) {
            PendingIntent pendingIntentAlarmIntent = alarmIntent(context, it.next(), 536870912);
            if (pendingIntentAlarmIntent != null) {
                alarmManager.cancel(pendingIntentAlarmIntent);
                pendingIntentAlarmIntent.cancel();
            }
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static void reconcile(Context context, Config config) {
        channels(context);
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(AlarmManager.class);
        JobScheduler jobScheduler = (JobScheduler) context.getSystemService(JobScheduler.class);
        if (!config.enabled) {
            cancelAlarms(context, config);
            if (jobScheduler != null) {
                jobScheduler.cancel(RESULT_JOB);
                return;
            }
            return;
        }
        long jCurrentTimeMillis = System.currentTimeMillis();
        seedBeforeKickoff(context, config, jCurrentTimeMillis);
        for (Match match : config.matches.values()) {
            if (alarmManager != null && !match.finished && match.kickoff > jCurrentTimeMillis && !alreadySent(context, kickoffKey(match))) {
                try {
                    alarmManager.setAndAllowWhileIdle(0, Math.max(1000 + jCurrentTimeMillis, match.kickoff - (((long) config.minutes) * MINUTE)), alarmIntent(context, match.id, 134217728));
                } catch (RuntimeException e) {
                }
            }
        }
        reconcileResultJob(context, config);
    }

    private static void reconcileResultJob(Context context, Config config) {
        boolean z;
        JobScheduler jobScheduler = (JobScheduler) context.getSystemService(JobScheduler.class);
        long jCurrentTimeMillis = System.currentTimeMillis();
        Iterator<Match> it = config.matches.values().iterator();
        while (true) {
            if (!it.hasNext()) {
                z = false;
                break;
            }
            Match next = it.next();
            if (next.openLigaId > 0 && ((config.resultsEnabled && next.kickoff > jCurrentTimeMillis - 604800000 && !alreadySent(context, resultKey(next))) || (config.goalsEnabled && !next.finished && jCurrentTimeMillis <= next.kickoff + 12600000))) {
                z = true;
                break;
            }
        }
        if (jobScheduler != null) {
            if (!config.enabled || ((!config.resultsEnabled && !config.goalsEnabled) || !z)) {
                jobScheduler.cancel(RESULT_JOB);
            } else if (jobScheduler.getPendingJob(RESULT_JOB) == null) {
                try {
                    jobScheduler.schedule(new JobInfo.Builder(RESULT_JOB, new ComponentName(context, (Class<?>) ResultJob.class)).setRequiredNetworkType(1).setPeriodic(900000L, 300000L).setPersisted(true).build());
                } catch (RuntimeException e) {
                }
            }
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static boolean postNotification(Context context, String str, String str2, String str3, String str4) {
        NotificationManager notificationManager;
        if (!permitted(context) || (notificationManager = (NotificationManager) context.getSystemService(NotificationManager.class)) == null) {
            return false;
        }
        channels(context);
        NotificationChannel notificationChannel = notificationManager.getNotificationChannel(str2);
        if (notificationChannel == null || notificationChannel.getImportance() == 0) {
            return false;
        }
        Intent intent = new Intent(context, (Class<?>) MainActivity.class);
        intent.addFlags(603979776);
        intent.putExtra("south_route", "fixtures");
        try {
            notificationManager.notify(str, PERMISSION_REQUEST, new Notification.Builder(context, str2).setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(str3).setContentText(str4).setStyle(new Notification.BigTextStyle().bigText(str4)).setContentIntent(PendingIntent.getActivity(context, 0, intent, 201326592)).setAutoCancel(true).setShowWhen(true).build());
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    public static final class AlarmReceiver extends BroadcastReceiver {
        @Override // android.content.BroadcastReceiver
        public void onReceive(Context context, Intent intent) {
            if (ReminderEngine.ALARM_ACTION.equals(intent.getAction())) {
                synchronized (ReminderEngine.LOCK) {
                    Config config = ReminderEngine.read(context);
                    Match match = config.matches.get(intent.getStringExtra("matchId"));
                    if (config.enabled && match != null && !match.finished) {
                        long jCurrentTimeMillis = System.currentTimeMillis();
                        if (jCurrentTimeMillis >= match.kickoff) {
                            return;
                        }
                        if (jCurrentTimeMillis >= match.kickoff - (((long) config.minutes) * ReminderEngine.MINUTE)) {
                            String strKickoffKey = ReminderEngine.kickoffKey(match);
                            if (ReminderEngine.alreadySent(context, strKickoffKey)) {
                                return;
                            }
                            if (ReminderEngine.postNotification(context, strKickoffKey, ReminderEngine.KICKOFF_CHANNEL, "南看台 · 即将开赛", String.valueOf(match.home) + " vs " + match.away + " · " + match.competition + " · 约 " + Math.max(1L, (((match.kickoff - jCurrentTimeMillis) + ReminderEngine.MINUTE) - 1) / ReminderEngine.MINUTE) + " 分钟后开赛")) {
                                ReminderEngine.saveSent(context, strKickoffKey);
                            }
                            return;
                        }
                        ReminderEngine.reconcile(context, config);
                    }
                }
            }
        }
    }

    public static final class RestoreReceiver extends BroadcastReceiver {
        @Override // android.content.BroadcastReceiver
        public void onReceive(Context context, Intent intent) {
            String action = intent.getAction();
            if ("android.intent.action.BOOT_COMPLETED".equals(action) || "android.intent.action.MY_PACKAGE_REPLACED".equals(action)) {
                ReminderEngine.restore(context);
            }
        }
    }

    public static final class ResultJob extends JobService {
        private volatile Thread worker;

        @Override // android.app.job.JobService
        public boolean onStartJob(final JobParameters jobParameters) {
            Thread thread = new Thread(new Runnable() { // from class: cn.redhome.fanhub.ReminderEngine$ResultJob$$ExternalSyntheticLambda0
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m13lambda$0$cnredhomefanhubReminderEngine$ResultJob(jobParameters);
                }
            }, "south1900-result-check");
            this.worker = thread;
            thread.start();
            return true;
        }

        /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-ReminderEngine$ResultJob, reason: not valid java name */
        /* synthetic */ void m13lambda$0$cnredhomefanhubReminderEngine$ResultJob(JobParameters jobParameters) {
            boolean zIsInterrupted;
            try {
                ReminderEngine.pollResults(getApplicationContext());
                if (zIsInterrupted) {
                    return;
                }
            } finally {
                if (!Thread.currentThread().isInterrupted() && this.worker == Thread.currentThread()) {
                    jobFinished(jobParameters, false);
                }
            }
        }

        @Override // android.app.job.JobService
        public boolean onStopJob(JobParameters jobParameters) {
            Thread thread = this.worker;
            this.worker = null;
            if (thread != null) {
                thread.interrupt();
                return true;
            }
            return true;
        }
    }

    private static boolean goalWindow(Match match, long j) {
        return !match.finished && j >= match.kickoff && j <= match.kickoff + 12600000;
    }

    private static boolean resultWindow(Match match, long j) {
        return j >= match.kickoff + 4800000 && j <= match.kickoff + 604800000;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static void pollResults(Context context) {
        if (foreground || !permitted(context)) {
            return;
        }
        ArrayList<Match> arrayList = new ArrayList();
        synchronized (LOCK) {
            Config config = read(context);
            if (config.enabled && (config.resultsEnabled || config.goalsEnabled)) {
                long jCurrentTimeMillis = System.currentTimeMillis();
                for (Match match : config.matches.values()) {
                    if (match.openLigaId > 0 && ((config.goalsEnabled && goalWindow(match, jCurrentTimeMillis)) || (config.resultsEnabled && resultWindow(match, jCurrentTimeMillis) && !alreadySent(context, resultKey(match))))) {
                        arrayList.add(match);
                    }
                }
                int i = 0;
                for (Match match2 : arrayList) {
                    if (foreground || Thread.currentThread().isInterrupted()) {
                        break;
                    }
                    int i2 = i + 1;
                    if (i >= 12) {
                        break;
                    }
                    try {
                        JSONObject jSONObjectFetchMatch = fetchMatch(match2);
                        if (jSONObjectFetchMatch != null && !Thread.currentThread().isInterrupted()) {
                            synchronized (LOCK) {
                                Config config2 = read(context);
                                Match match3 = config2.matches.get(match2.id);
                                if (config2.enabled && match3 != null && match3.openLigaId == match2.openLigaId && match3.kickoff == match2.kickoff) {
                                    processSnapshot(context, config2, match3, jSONObjectFetchMatch, System.currentTimeMillis());
                                }
                            }
                        }
                    } catch (Exception e) {
                    }
                    i = i2;
                }
                if (!Thread.currentThread().isInterrupted()) {
                    synchronized (LOCK) {
                        reconcileResultJob(context, read(context));
                    }
                }
            }
        }
    }

    private static JSONObject fetchMatch(Match match) throws Exception {
        HttpURLConnection httpURLConnection = (HttpURLConnection) new URL("https://api.openligadb.de/getmatchdata/" + match.openLigaId).openConnection();
        httpURLConnection.setConnectTimeout(7500);
        httpURLConnection.setReadTimeout(7500);
        httpURLConnection.setInstanceFollowRedirects(false);
        httpURLConnection.setRequestProperty("Accept", "application/json");
        httpURLConnection.setRequestProperty("User-Agent", "South1900-Android/3.1 (personal fan app)");
        try {
            Throwable th = null;
            if (httpURLConnection.getResponseCode() == 200) {
                ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
                try {
                    InputStream inputStream = httpURLConnection.getInputStream();
                    try {
                        byte[] bArr = new byte[4096];
                        int i = 0;
                        while (true) {
                            int i2 = inputStream.read(bArr);
                            if (i2 != -1) {
                                i += i2;
                                if (i > 512000 || Thread.currentThread().isInterrupted()) {
                                    break;
                                }
                                byteArrayOutputStream.write(bArr, 0, i2);
                            } else {
                                if (inputStream != null) {
                                    inputStream.close();
                                }
                                JSONObject jSONObject = new JSONObject(new String(byteArrayOutputStream.toByteArray(), StandardCharsets.UTF_8));
                                httpURLConnection.disconnect();
                                return jSONObject;
                            }
                        }
                        throw new IOException("limited");
                    } catch (Throwable th2) {
                        if (inputStream == null) {
                            throw th2;
                        }
                        inputStream.close();
                        throw th2;
                    }
                } catch (Throwable th3) {
                    if (0 == 0) {
                        throw th3;
                    }
                    if (null != th3) {
                        th.addSuppressed(th3);
                    }
                    throw null;
                }
            }
            httpURLConnection.disconnect();
            return null;
        } catch (Throwable th4) {
            httpURLConnection.disconnect();
            throw th4;
        }
    }

    static int[] verifiedResult(JSONObject jSONObject, long j, long j2) {
        JSONArray jSONArrayOptJSONArray;
        if (!verifiedIdentity(jSONObject, j, j2, 259200000L) || !jSONObject.optBoolean("matchIsFinished", false) || (jSONArrayOptJSONArray = jSONObject.optJSONArray("matchResults")) == null) {
            return null;
        }
        int i = Integer.MIN_VALUE;
        int i2 = -1;
        int i3 = -1;
        for (int i4 = 0; i4 < jSONArrayOptJSONArray.length(); i4++) {
            JSONObject jSONObjectOptJSONObject = jSONArrayOptJSONArray.optJSONObject(i4);
            if (jSONObjectOptJSONObject != null) {
                String lowerCase = jSONObjectOptJSONObject.optString("resultTypeKind", "").toLowerCase(Locale.ROOT);
                String lowerCase2 = jSONObjectOptJSONObject.optString("resultName", "").toLowerCase(Locale.ROOT);
                int iOptInt = jSONObjectOptJSONObject.optInt("pointsTeam1", -1);
                int iOptInt2 = jSONObjectOptJSONObject.optInt("pointsTeam2", -1);
                int iOptInt3 = jSONObjectOptJSONObject.optInt("resultOrderID", 0);
                if (!lowerCase.contains("halftime") && !lowerCase.contains("half_time") && !lowerCase2.contains("halbzeit") && iOptInt >= 0 && iOptInt2 >= 0 && iOptInt <= 99 && iOptInt2 <= 99 && iOptInt3 >= i) {
                    i = iOptInt3;
                    i2 = iOptInt;
                    i3 = iOptInt2;
                }
            }
        }
        if (i == Integer.MIN_VALUE) {
            return null;
        }
        return new int[]{i2, i3};
    }

    private static boolean verifiedIdentity(JSONObject jSONObject, long j, long j2, long j3) {
        if (j <= 0 || jSONObject.optLong("matchID", 0L) != j) {
            return false;
        }
        JSONObject jSONObjectOptJSONObject = jSONObject.optJSONObject("team1");
        JSONObject jSONObjectOptJSONObject2 = jSONObject.optJSONObject("team2");
        if (jSONObjectOptJSONObject == null || jSONObjectOptJSONObject2 == null || (!(jSONObjectOptJSONObject.optLong("teamId") == 40 || jSONObjectOptJSONObject2.optLong("teamId") == 40) || jSONObjectOptJSONObject.optLong("teamId") <= 0 || jSONObjectOptJSONObject2.optLong("teamId") <= 0 || jSONObjectOptJSONObject.optLong("teamId") == jSONObjectOptJSONObject2.optLong("teamId"))) {
            return false;
        }
        try {
            return Math.abs(Instant.parse(jSONObject.getString("matchDateTimeUTC")).toEpochMilli() - j2) <= j3;
        } catch (Exception e) {
            return false;
        }
    }

    static final class Goal {
        final int away;
        final int home;
        final long id;
        final int minute;
        final String name;

        Goal(long j, int i, int i2, int i3, String str) {
            this.id = j;
            this.home = i;
            this.away = i2;
            this.minute = i3;
            this.name = str;
        }

        String token() {
            return String.valueOf(this.id) + ":" + this.home + ":" + this.away;
        }
    }

    static ArrayList<Goal> verifiedGoals(JSONObject jSONObject, long j, long j2) {
        JSONArray jSONArrayOptJSONArray;
        if (!verifiedIdentity(jSONObject, j, j2, 120000L) || (jSONArrayOptJSONArray = jSONObject.optJSONArray("goals")) == null || jSONArrayOptJSONArray.length() > 50) {
            return null;
        }
        ArrayList<Goal> arrayList = new ArrayList<>();
        HashSet hashSet = new HashSet();
        int i = -1;
        int i2 = 0;
        int i3 = 0;
        int i4 = 0;
        while (i2 < jSONArrayOptJSONArray.length()) {
            JSONObject jSONObjectOptJSONObject = jSONArrayOptJSONArray.optJSONObject(i2);
            if (jSONObjectOptJSONObject == null) {
                return null;
            }
            long jOptLong = jSONObjectOptJSONObject.optLong("goalID", 0L);
            int iOptInt = jSONObjectOptJSONObject.optInt("scoreTeam1", -1);
            int iOptInt2 = jSONObjectOptJSONObject.optInt("scoreTeam2", -1);
            int iOptInt3 = jSONObjectOptJSONObject.optInt("matchMinute", -1);
            if (jOptLong <= 0 || !hashSet.add(Long.valueOf(jOptLong)) || iOptInt3 < 0 || iOptInt3 > 150 || iOptInt3 < i || !((iOptInt == i3 + 1 && iOptInt2 == i4) || (iOptInt == i3 && iOptInt2 == i4 + 1))) {
                return null;
            }
            arrayList.add(new Goal(jOptLong, iOptInt, iOptInt2, iOptInt3, clean(jSONObjectOptJSONObject.optString("goalGetterName", ""), 60)));
            i2++;
            i = iOptInt3;
            i4 = iOptInt2;
            i3 = iOptInt;
        }
        JSONArray jSONArrayOptJSONArray2 = jSONObject.optJSONArray("matchResults");
        if (jSONArrayOptJSONArray2 != null) {
            for (int i5 = 0; i5 < jSONArrayOptJSONArray2.length(); i5++) {
                JSONObject jSONObjectOptJSONObject2 = jSONArrayOptJSONArray2.optJSONObject(i5);
                if (jSONObjectOptJSONObject2 != null && (jSONObjectOptJSONObject2.optInt("pointsTeam1", -1) > i3 || jSONObjectOptJSONObject2.optInt("pointsTeam2", -1) > i4)) {
                    return null;
                }
            }
        }
        return arrayList;
    }

    private static JSONObject goalStates(Context context) {
        try {
            return new JSONObject(prefs(context).getString(GOAL_STATES, "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    private static void pruneGoalStates(Context context, Config config, Config config2) {
        JSONObject jSONObjectGoalStates = goalStates(context);
        JSONObject jSONObject = new JSONObject();
        if (config.enabled && config.goalsEnabled && config2.enabled && config2.goalsEnabled) {
            for (Match match : config2.matches.values()) {
                Match match2 = config.matches.get(match.id);
                if (match2 != null && match2.openLigaId == match.openLigaId && match2.kickoff == match.kickoff && match.openLigaId > 0) {
                    try {
                        JSONObject jSONObjectOptJSONObject = jSONObjectGoalStates.optJSONObject(Long.toString(match.openLigaId));
                        if (jSONObjectOptJSONObject != null) {
                            jSONObject.put(Long.toString(match.openLigaId), jSONObjectOptJSONObject);
                        }
                    } catch (Exception e) {
                    }
                }
            }
        }
        prefs(context).edit().putString(GOAL_STATES, jSONObject.toString()).commit();
    }

    private static void seedBeforeKickoff(Context context, Config config, long j) {
        if (!config.enabled || !config.goalsEnabled || !permitted(context)) {
            return;
        }
        JSONObject jSONObjectGoalStates = goalStates(context);
        boolean z = false;
        for (Match match : config.matches.values()) {
            String string = Long.toString(match.openLigaId);
            if (match.openLigaId > 0 && !match.finished && j < match.kickoff && !jSONObjectGoalStates.has(string)) {
                try {
                    jSONObjectGoalStates.put(string, new JSONObject().put("prefix", new JSONArray()).put("seen", new JSONArray()));
                    z = true;
                } catch (Exception e) {
                }
            }
        }
        if (z) {
            prefs(context).edit().putString(GOAL_STATES, jSONObjectGoalStates.toString()).commit();
        }
    }

    static final class GoalDelta {
        final int count;
        final Goal latest;
        final JSONObject newState;

        GoalDelta(JSONObject jSONObject, int i, Goal goal) {
            this.newState = jSONObject;
            this.count = i;
            this.latest = goal;
        }
    }

    static GoalDelta goalDelta(JSONObject jSONObject, ArrayList<Goal> arrayList) throws Exception {
        int i;
        Goal goal;
        JSONArray jSONArrayOptJSONArray = jSONObject == null ? null : jSONObject.optJSONArray("prefix");
        JSONArray jSONArrayOptJSONArray2 = jSONObject == null ? null : jSONObject.optJSONArray("seen");
        HashSet hashSet = new HashSet();
        if (jSONArrayOptJSONArray2 != null) {
            for (int i2 = 0; i2 < jSONArrayOptJSONArray2.length(); i2++) {
                long jOptLong = jSONArrayOptJSONArray2.optLong(i2, 0L);
                if (jOptLong > 0) {
                    hashSet.add(Long.valueOf(jOptLong));
                }
            }
        }
        boolean z = jSONArrayOptJSONArray != null && jSONArrayOptJSONArray.length() <= arrayList.size();
        if (z) {
            for (int i3 = 0; i3 < jSONArrayOptJSONArray.length(); i3++) {
                if (!arrayList.get(i3).token().equals(jSONArrayOptJSONArray.optString(i3))) {
                    z = false;
                    break;
                }
            }
        }
        JSONArray jSONArray = new JSONArray();
        JSONArray jSONArray2 = new JSONArray();
        Goal goal2 = null;
        int i4 = 0;
        for (int i5 = 0; i5 < arrayList.size(); i5++) {
            Goal goal3 = arrayList.get(i5);
            if (z && i5 >= jSONArrayOptJSONArray.length() && !hashSet.contains(Long.valueOf(goal3.id))) {
                i4++;
                goal2 = goal3;
            }
            hashSet.add(Long.valueOf(goal3.id));
            jSONArray.put(goal3.token());
        }
        if (hashSet.size() <= 200) {
            i = i4;
            goal = goal2;
        } else {
            hashSet.clear();
            Iterator<Goal> it = arrayList.iterator();
            while (it.hasNext()) {
                hashSet.add(Long.valueOf(it.next().id));
            }
            goal = null;
            i = 0;
        }
        ArrayList arrayList2 = new ArrayList(hashSet);
        Collections.sort(arrayList2);
        Iterator it2 = arrayList2.iterator();
        while (it2.hasNext()) {
            jSONArray2.put(((Long) it2.next()).longValue());
        }
        return new GoalDelta(new JSONObject().put("prefix", jSONArray).put("seen", jSONArray2), i, goal);
    }

    private static void processSnapshot(Context context, Config config, Match match, JSONObject jSONObject, long j) {
        String str;
        int[] iArrVerifiedResult;
        ArrayList<Goal> arrayListVerifiedGoals;
        String str2;
        if (!config.goalsEnabled || !goalWindow(match, j) || jSONObject.optBoolean("matchIsFinished", false) || (arrayListVerifiedGoals = verifiedGoals(jSONObject, match.openLigaId, match.kickoff)) == null) {
            str = " ";
        } else {
            try {
                JSONObject jSONObjectGoalStates = goalStates(context);
                String string = Long.toString(match.openLigaId);
                JSONObject jSONObjectOptJSONObject = jSONObjectGoalStates.optJSONObject(string);
                GoalDelta goalDelta = goalDelta(jSONObjectOptJSONObject, arrayListVerifiedGoals);
                jSONObjectGoalStates.put(string, goalDelta.newState);
                if (jSONObjectOptJSONObject == null || !goalDelta.newState.toString().equals(jSONObjectOptJSONObject.toString())) {
                    prefs(context).edit().putString(GOAL_STATES, jSONObjectGoalStates.toString()).commit();
                }
                if (goalDelta.count <= 0 || goalDelta.latest == null || j - match.kickoff > (((long) goalDelta.latest.minute) + 55) * MINUTE) {
                    str = " ";
                } else {
                    try {
                        Goal goal = arrayListVerifiedGoals.get(arrayListVerifiedGoals.size() - 1);
                        if (goalDelta.count > 1) {
                            str2 = "（期间新增" + goalDelta.count + "个进球）";
                        } else {
                            str2 = goalDelta.latest.name.isEmpty() ? "" : " · " + goalDelta.latest.name;
                        }
                        str = " ";
                        try {
                            postNotification(context, "goal:" + match.openLigaId, GOAL_CHANNEL, "南看台 · 进球动态", String.valueOf(match.home) + str + goal.home + " : " + goal.away + str + match.away + str2 + " · OpenLigaDB 社区数据");
                        } catch (Exception e) {
                        }
                    } catch (Exception e2) {
                        str = " ";
                    }
                }
            } catch (Exception e3) {
                str = " ";
            }
        }
        if (config.resultsEnabled && resultWindow(match, j) && !alreadySent(context, resultKey(match)) && (iArrVerifiedResult = verifiedResult(jSONObject, match.openLigaId, match.kickoff)) != null && postNotification(context, resultKey(match), RESULT_CHANNEL, "南看台 · 完场比分", String.valueOf(match.home) + str + iArrVerifiedResult[0] + " : " + iArrVerifiedResult[1] + str + match.away + " · OpenLigaDB 社区数据")) {
            saveSent(context, resultKey(match));
        }
    }
}
