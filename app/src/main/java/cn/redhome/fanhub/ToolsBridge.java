package cn.redhome.fanhub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.CalendarContract;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public final class ToolsBridge {
    private static final long EARLIEST = 946684800000L;
    private static final DateTimeFormatter ICAL_TIME = DateTimeFormatter.ofPattern("uuuuMMdd'T'HHmmss'Z'", Locale.ROOT).withZone(ZoneOffset.UTC);
    private static final long LATEST = 4102444800000L;
    private static final int MAX_ASSET_BYTES = 20971520;
    private static final int MAX_EVENTS = 120;
    private static final int MAX_JSON = 150000;
    private static final String PATH_PREFIX = "assets/fan-materials/";
    private static final String PENDING_ICS = "south.tools.pending.ics";
    private static final String PENDING_PATH = "south.tools.pending.path";
    private static final int REQUEST_EXPORT = 1901;
    private final Activity activity;
    private final AssetReader assetReader;
    private final Context context;
    private String pendingCalendar;
    private String pendingPath;
    private final ExecutorService writer;

    interface AssetReader {
        InputStream open(String str) throws IOException;
    }

    public ToolsBridge(Activity activity) {
        this(activity, null);
    }

    ToolsBridge(Activity activity, AssetReader assetReader) {
        this.writer = Executors.newSingleThreadExecutor();
        this.activity = activity;
        this.context = activity.getApplicationContext();
        this.assetReader = assetReader;
    }

    private InputStream openMaterial(String str) throws IOException {
        if (str.equals(safeAssetPath(str.substring("site/".length())))) {
            return this.assetReader != null ? this.assetReader.open(str.substring("site/".length())) : this.context.getAssets().open(str);
        }
        throw new IOException("path");
    }

    @JavascriptInterface
    public void calendar(String str) {
        try {
            final Event event = new Event(new JSONObject(limitJson(str)), false);
            this.activity.runOnUiThread(new Runnable() { // from class: cn.redhome.fanhub.ToolsBridge$$ExternalSyntheticLambda3
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m16lambda$0$cnredhomefanhubToolsBridge(event);
                }
            });
        } catch (Exception e) {
            toast("赛程尚未确认，无法创建日历事件");
        }
    }

    /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-ToolsBridge, reason: not valid java name */
    /* synthetic */ void m16lambda$0$cnredhomefanhubToolsBridge(Event event) {
        if (active()) {
            Intent intent = new Intent("android.intent.action.INSERT", CalendarContract.Events.CONTENT_URI);
            intent.putExtra("title", event.title);
            intent.putExtra("description", event.description);
            intent.putExtra("eventLocation", event.location);
            intent.putExtra("beginTime", event.start);
            intent.putExtra("endTime", event.end);
            intent.putExtra("allDay", false);
            try {
                this.activity.startActivity(intent);
            } catch (ActivityNotFoundException e) {
                toast("手机没有可打开的日历应用，请试试导出 .ics");
            } catch (RuntimeException e2) {
                toast("日历应用暂时无法打开");
            }
        }
    }

    @JavascriptInterface
    public void exportCalendar(String str) {
        try {
            JSONArray jSONArray = new JSONArray(limitJson(str));
            if (jSONArray.length() < 1 || jSONArray.length() > MAX_EVENTS) {
                throw new IllegalArgumentException();
            }
            ArrayList arrayList = new ArrayList();
            HashSet hashSet = new HashSet();
            for (int i = 0; i < jSONArray.length(); i++) {
                Event event = new Event(jSONArray.getJSONObject(i), true);
                if (!hashSet.add(event.uid)) {
                    throw new IllegalArgumentException("duplicate UID");
                }
                arrayList.add(event);
            }
            final String strMakeCalendar = makeCalendar(arrayList, System.currentTimeMillis());
            if (strMakeCalendar.getBytes(StandardCharsets.UTF_8).length > 180000) {
                throw new IllegalArgumentException();
            }
            this.activity.runOnUiThread(new Runnable() { // from class: cn.redhome.fanhub.ToolsBridge$$ExternalSyntheticLambda0
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m17lambda$1$cnredhomefanhubToolsBridge(strMakeCalendar);
                }
            });
        } catch (Exception e) {
            toast("暂时没有可导出的有效赛程");
        }
    }

    /* JADX INFO: renamed from: lambda$1$cn-redhome-fanhub-ToolsBridge, reason: not valid java name */
    /* synthetic */ void m17lambda$1$cnredhomefanhubToolsBridge(String str) {
        beginDocument(null, str, "text/calendar", "south1900-fixtures.ics");
    }

    @JavascriptInterface
    public void saveAsset(String str, String str2) {
        final String str3;
        try {
            final String strSafeAssetPath = safeAssetPath(str);
            String lowerCase = strSafeAssetPath.substring(strSafeAssetPath.lastIndexOf(46) + 1).toLowerCase(Locale.ROOT);
            if (lowerCase.equals("png")) {
                str3 = "image/png";
            } else {
                str3 = lowerCase.equals("webp") ? "image/webp" : "image/jpeg";
            }
            final String strSafeFilename = safeFilename(str2, strSafeAssetPath.substring(strSafeAssetPath.lastIndexOf(47) + 1), lowerCase);
            Throwable th = null;
            try {
                InputStream inputStreamOpenMaterial = openMaterial(strSafeAssetPath);
                try {
                    if (inputStreamOpenMaterial.read() < 0) {
                        throw new IllegalArgumentException("empty asset");
                    }
                    if (inputStreamOpenMaterial != null) {
                        inputStreamOpenMaterial.close();
                    }
                    this.activity.runOnUiThread(new Runnable() { // from class: cn.redhome.fanhub.ToolsBridge$$ExternalSyntheticLambda2
                        @Override // java.lang.Runnable
                        public final void run() {
                            this.f$0.m18lambda$2$cnredhomefanhubToolsBridge(strSafeAssetPath, str3, strSafeFilename);
                        }
                    });
                } catch (Throwable th2) {
                    if (inputStreamOpenMaterial == null) {
                        throw th2;
                    }
                    inputStreamOpenMaterial.close();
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
        } catch (Exception e) {
            toast("仅支持保存应用内的球迷素材图片");
        }
    }

    /* JADX INFO: renamed from: lambda$2$cn-redhome-fanhub-ToolsBridge, reason: not valid java name */
    /* synthetic */ void m18lambda$2$cnredhomefanhubToolsBridge(String str, String str2, String str3) {
        beginDocument(str, null, str2, str3);
    }

    private void beginDocument(String str, String str2, String str3, String str4) {
        if (active()) {
            if (this.pendingPath != null || this.pendingCalendar != null) {
                toast("请先完成当前保存操作");
                return;
            }
            Intent intent = new Intent("android.intent.action.CREATE_DOCUMENT");
            intent.setType(str3);
            intent.addCategory("android.intent.category.OPENABLE");
            intent.putExtra("android.intent.extra.TITLE", str4);
            this.pendingPath = str;
            this.pendingCalendar = str2;
            try {
                this.activity.startActivityForResult(intent, REQUEST_EXPORT);
            } catch (RuntimeException e) {
                this.pendingPath = null;
                this.pendingCalendar = null;
                toast("找不到可用的系统文件保存器");
            }
        }
    }

    public boolean onActivityResult(int i, int i2, Intent intent) {
        if (i != REQUEST_EXPORT) {
            return false;
        }
        final String str = this.pendingPath;
        final String str2 = this.pendingCalendar;
        this.pendingPath = null;
        this.pendingCalendar = null;
        if (i2 != -1) {
            return true;
        }
        final Uri data = intent != null ? intent.getData() : null;
        if (data == null || !"content".equalsIgnoreCase(data.getScheme()) || (str == null && str2 == null)) {
            toast("保存操作已失效，请重试");
            return true;
        }
        try {
            this.writer.execute(new Runnable() { // from class: cn.redhome.fanhub.ToolsBridge$$ExternalSyntheticLambda4
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m19lambda$3$cnredhomefanhubToolsBridge(str2, str, data);
                }
            });
        } catch (RuntimeException e) {
            toast("保存操作已失效，请重试");
        }
        return true;
    }

    /* JADX INFO: renamed from: lambda$3$cn-redhome-fanhub-ToolsBridge, reason: not valid java name */
    /* synthetic */ void m19lambda$3$cnredhomefanhubToolsBridge(String str, String str2, Uri uri) {
        InputStream inputStreamOpenMaterial;
        Throwable th = null;
        try {
            if (str != null) {
                inputStreamOpenMaterial = new ByteArrayInputStream(str.getBytes(StandardCharsets.UTF_8));
            } else {
                inputStreamOpenMaterial = openMaterial(str2);
            }
            try {
                OutputStream outputStreamOpenOutputStream = this.context.getContentResolver().openOutputStream(uri, "w");
                try {
                    if (outputStreamOpenOutputStream == null) {
                        throw new IllegalStateException("no output");
                    }
                    byte[] bArr = new byte[8192];
                    int i = 0;
                    while (true) {
                        int i2 = inputStreamOpenMaterial.read(bArr);
                        if (i2 != -1) {
                            i += i2;
                            if (i > MAX_ASSET_BYTES) {
                                throw new IllegalStateException("asset too large");
                            }
                            outputStreamOpenOutputStream.write(bArr, 0, i2);
                        } else {
                            if (i == 0) {
                                throw new IllegalStateException("empty source");
                            }
                            outputStreamOpenOutputStream.flush();
                            if (outputStreamOpenOutputStream != null) {
                                outputStreamOpenOutputStream.close();
                            }
                            if (inputStreamOpenMaterial != null) {
                                inputStreamOpenMaterial.close();
                            }
                            toast(str != null ? "赛程日历文件已保存，可在日历应用中导入" : "图片已保存到选定位置");
                            return;
                        }
                    }
                } catch (Throwable th2) {
                    if (outputStreamOpenOutputStream == null) {
                        throw th2;
                    }
                    outputStreamOpenOutputStream.close();
                    throw th2;
                }
            } catch (Throwable th3) {
                if (0 == 0) {
                    th = th3;
                } else if (null != th3) {
                    th.addSuppressed(th3);
                }
                if (inputStreamOpenMaterial == null) {
                    throw th;
                }
                inputStreamOpenMaterial.close();
                throw th;
            }
        } catch (Throwable th4) {
            if (0 == 0) {
                throw th4;
            }
            if (null != th4) {
                try {
                    th.addSuppressed(th4);
                } catch (Exception e) {
                    toast("保存失败，请检查选定位置后重试");
                    return;
                }
            }
            throw null;
        }
    }

    public void saveState(Bundle bundle) {
        if (bundle == null) {
            return;
        }
        bundle.putString(PENDING_PATH, this.pendingPath);
        bundle.putString(PENDING_ICS, this.pendingCalendar);
    }

    public void restoreState(Bundle bundle) {
        if (bundle == null) {
            return;
        }
        String string = bundle.getString(PENDING_PATH);
        String string2 = bundle.getString(PENDING_ICS);
        if (string != null) {
            try {
                if (safeAssetPath(string.substring("site/".length())).equals(string)) {
                    this.pendingPath = string;
                    return;
                }
                return;
            } catch (RuntimeException e) {
                return;
            }
        }
        if (string2 != null && string2.length() <= 180000 && string2.startsWith("BEGIN:VCALENDAR\r\n") && string2.endsWith("END:VCALENDAR\r\n")) {
            this.pendingCalendar = string2;
        }
    }

    public void close() {
        this.writer.shutdown();
    }

    private boolean active() {
        return (this.activity.isFinishing() || this.activity.isDestroyed()) ? false : true;
    }

    private void toast(final String str) {
        new Handler(Looper.getMainLooper()).post(new Runnable() { // from class: cn.redhome.fanhub.ToolsBridge$$ExternalSyntheticLambda1
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m20lambda$4$cnredhomefanhubToolsBridge(str);
            }
        });
    }

    /* JADX INFO: renamed from: lambda$4$cn-redhome-fanhub-ToolsBridge, reason: not valid java name */
    /* synthetic */ void m20lambda$4$cnredhomefanhubToolsBridge(String str) {
        Toast.makeText(this.context, str, 0).show();
    }

    private static String limitJson(String str) {
        if (str == null || str.length() > MAX_JSON) {
            throw new IllegalArgumentException();
        }
        return str;
    }

    static String safeAssetPath(String str) {
        if (str == null || !str.startsWith(PATH_PREFIX)) {
            throw new IllegalArgumentException();
        }
        String strSubstring = str.substring(PATH_PREFIX.length());
        if (!strSubstring.matches("[\\p{L}\\p{N}_ -][\\p{L}\\p{N}_. -]{0,110}\\.(?i:png|jpg|jpeg|webp)") || strSubstring.contains("..")) {
            throw new IllegalArgumentException("path");
        }
        return "site/assets/fan-materials/" + strSubstring;
    }

    static String safeFilename(String str, String str2, String str3) {
        String strReplaceFirst = (str == null ? "" : str.replaceAll("[^\\p{L}\\p{N}_. -]", "_").trim()).replaceFirst("^\\.+", "");
        int iLastIndexOf = strReplaceFirst.lastIndexOf(46);
        if (iLastIndexOf > 0) {
            strReplaceFirst = strReplaceFirst.substring(0, iLastIndexOf);
        }
        if (strReplaceFirst.length() > 100) {
            strReplaceFirst = strReplaceFirst.substring(0, 100);
        }
        if (strReplaceFirst.isEmpty()) {
            strReplaceFirst = str2.substring(0, str2.lastIndexOf(46));
        }
        return String.valueOf(strReplaceFirst) + "." + str3;
    }

    static final class Event {
        final String description;
        final long end;
        final String location;
        final long start;
        final String title;
        final String uid;

        Event(JSONObject jSONObject, boolean z) throws Exception {
            this.title = ToolsBridge.plain(jSONObject.optString("title", ""), 180, false);
            this.description = ToolsBridge.plain(jSONObject.optString("description", ""), 2500, true);
            this.location = ToolsBridge.plain(jSONObject.optString("location", ""), 240, false);
            String strPlain = ToolsBridge.plain(jSONObject.optString("uid", ""), 180, false);
            if (this.title.trim().isEmpty() || (z && strPlain.trim().isEmpty())) {
                throw new IllegalArgumentException("title/uid");
            }
            this.uid = strPlain.contains("@") ? strPlain : String.valueOf(strPlain) + "@south1900.local";
            Object obj = jSONObject.get("startMillis");
            Object obj2 = jSONObject.get("endMillis");
            if (!(obj instanceof Number) || !(obj2 instanceof Number)) {
                throw new IllegalArgumentException("time");
            }
            this.start = ((Number) obj).longValue();
            this.end = ((Number) obj2).longValue();
            if (this.start < ToolsBridge.EARLIEST || this.end > ToolsBridge.LATEST || this.end <= this.start || this.end - this.start > 86400000) {
                throw new IllegalArgumentException("time range");
            }
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static String plain(String str, int i, boolean z) {
        String strReplaceAll = str.replace("\r\n", "\n").replace('\r', '\n').replaceAll(z ? "[\\p{Cntrl}&&[^\\n]]" : "[\\p{Cntrl}]", " ");
        if (strReplaceAll.length() > i) {
            throw new IllegalArgumentException("field too long");
        }
        return strReplaceAll;
    }

    static String escapeIcal(String str) {
        return str.replace("\\", "\\\\").replace("\r\n", "\n").replace('\r', '\n').replace("\n", "\\n").replace(";", "\\;").replace(",", "\\,");
    }

    static String foldLine(String str) {
        StringBuilder sb = new StringBuilder();
        int iCharCount = 0;
        int i = 0;
        while (iCharCount < str.length()) {
            int iCodePointAt = str.codePointAt(iCharCount);
            String str2 = new String(Character.toChars(iCodePointAt));
            int length = str2.getBytes(StandardCharsets.UTF_8).length;
            if (i + length > 75) {
                sb.append("\r\n ");
                i = 1;
            }
            sb.append(str2);
            i += length;
            iCharCount += Character.charCount(iCodePointAt);
        }
        return String.valueOf(sb.toString()) + "\r\n";
    }

    static String makeCalendar(List<Event> list, long j) {
        StringBuilder sb = new StringBuilder("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//South 1900//Fixture Calendar//ZH\r\nCALSCALE:GREGORIAN\r\n");
        String str = ICAL_TIME.format(Instant.ofEpochMilli(j));
        for (Event event : list) {
            sb.append("BEGIN:VEVENT\r\n");
            sb.append(foldLine("UID:" + escapeIcal(event.uid)));
            sb.append("DTSTAMP:").append(str).append("\r\n");
            sb.append("DTSTART:").append(ICAL_TIME.format(Instant.ofEpochMilli(event.start))).append("\r\n");
            sb.append("DTEND:").append(ICAL_TIME.format(Instant.ofEpochMilli(event.end))).append("\r\n");
            sb.append(foldLine("SUMMARY:" + escapeIcal(event.title)));
            if (!event.description.isEmpty()) {
                sb.append(foldLine("DESCRIPTION:" + escapeIcal(event.description)));
            }
            if (!event.location.isEmpty()) {
                sb.append(foldLine("LOCATION:" + escapeIcal(event.location)));
            }
            sb.append("END:VEVENT\r\n");
        }
        return sb.append("END:VCALENDAR\r\n").toString();
    }
}
