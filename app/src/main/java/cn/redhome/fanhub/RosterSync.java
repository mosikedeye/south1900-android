package cn.redhome.fanhub;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public final class RosterSync {
    private static final int MAX = 2000000;
    private static final long TTL = 21600000;
    private final Context context;
    private final SharedPreferences prefs;
    private final String ua;
    private final WebView web;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private volatile boolean busy = false;
    private volatile boolean closed = false;
    private volatile long lastAttempt = 0;

    public RosterSync(Context context, WebView webView) {
        this.context = context.getApplicationContext();
        this.web = webView;
        this.ua = webView.getSettings().getUserAgentString();
        this.prefs = this.context.getSharedPreferences("south_dfb_roster_v1", 0);
    }

    @JavascriptInterface
    public String getCached() {
        try {
            String string = this.prefs.getString("last_good", "");
            if (string != null && !string.isEmpty()) {
                return string;
            }
            Throwable th = null;
            try {
                InputStream inputStreamOpen = this.context.getAssets().open("site/apk-dfb-baseline.json");
                try {
                    return read(inputStreamOpen, 100000);
                } finally {
                    if (inputStreamOpen != null) {
                        inputStreamOpen.close();
                    }
                }
            } catch (Throwable th2) {
                if (0 == 0) {
                    throw th2;
                }
                if (null != th2) {
                    th.addSuppressed(th2);
                    throw null;
                }
                throw null;
            }
        } catch (Exception e) {
            return "";
        }
    }

    @JavascriptInterface
    public synchronized void refresh(boolean z) {
        if (!this.closed && !this.busy) {
            long jCurrentTimeMillis = System.currentTimeMillis();
            long j = this.prefs.getLong("last_success", 0L);
            if (z || ((j <= 0 || jCurrentTimeMillis < j || jCurrentTimeMillis - j >= TTL) && (this.lastAttempt <= 0 || jCurrentTimeMillis - this.lastAttempt >= 900000))) {
                if (!z || this.lastAttempt <= 0 || jCurrentTimeMillis - this.lastAttempt >= 10000) {
                    this.busy = true;
                    this.lastAttempt = jCurrentTimeMillis;
                    send("checking", "");
                    try {
                        this.io.execute(new Runnable() { // from class: cn.redhome.fanhub.RosterSync$$ExternalSyntheticLambda0
                            @Override // java.lang.Runnable
                            public final void run() {
                                this.f$0.m14lambda$0$cnredhomefanhubRosterSync();
                            }
                        });
                    } catch (RuntimeException e) {
                        this.busy = false;
                    }
                }
            }
        }
    }

    /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-RosterSync, reason: not valid java name */
    /* synthetic */ void m14lambda$0$cnredhomefanhubRosterSync() {
        JSONObject jSONObject;
        try {
            try {
                DfbRosterParser.Data data = DfbRosterParser.parse(fetch());
                long jCurrentTimeMillis = System.currentTimeMillis();
                JSONObject payload = toPayload(data, jCurrentTimeMillis);
                try {
                    jSONObject = new JSONObject(getCached());
                } catch (Exception e) {
                    jSONObject = null;
                }
                payload.put("changes", changes(jSONObject, payload, jCurrentTimeMillis));
                String string = payload.toString();
                this.prefs.edit().putString("last_good", string).putLong("last_success", jCurrentTimeMillis).apply();
                send("live", string);
            } catch (Exception e2) {
                send("offline", "");
            }
        } finally {
            this.busy = false;
        }
    }

    private String fetch() throws IOException {
        HttpsURLConnection httpsURLConnection = (HttpsURLConnection) new URL(DfbRosterParser.SOURCE).openConnection();
        httpsURLConnection.setInstanceFollowRedirects(false);
        httpsURLConnection.setConnectTimeout(12000);
        httpsURLConnection.setReadTimeout(15000);
        httpsURLConnection.setRequestMethod("GET");
        httpsURLConnection.setRequestProperty("User-Agent", this.ua);
        httpsURLConnection.setRequestProperty("Accept", "text/html,application/xhtml+xml");
        httpsURLConnection.setRequestProperty("Cache-Control", "no-cache");
        httpsURLConnection.setUseCaches(false);
        try {
            if (httpsURLConnection.getResponseCode() != 200) {
                throw new IOException("HTTP");
            }
            String contentType = httpsURLConnection.getContentType();
            if (contentType == null || !contentType.toLowerCase(Locale.ROOT).contains("text/html")) {
                throw new IOException("type");
            }
            Throwable th = null;
            try {
                InputStream inputStream = httpsURLConnection.getInputStream();
                try {
                    String str = read(inputStream, MAX);
                    if (inputStream != null) {
                        inputStream.close();
                    }
                    httpsURLConnection.disconnect();
                    return str;
                } catch (Throwable th2) {
                    if (inputStream != null) {
                        inputStream.close();
                    }
                    throw th2;
                }
            } catch (Throwable th3) {
                if (0 == 0) {
                    throw th3;
                }
                if (null != th3) {
                    th.addSuppressed(th3);
                    throw null;
                }
                throw null;
            }
        } catch (Throwable th4) {
            httpsURLConnection.disconnect();
            throw th4;
        }
    }

    static String read(InputStream inputStream, int i) throws IOException {
        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
        byte[] bArr = new byte[8192];
        int i2 = 0;
        while (true) {
            int i3 = inputStream.read(bArr);
            if (i3 != -1) {
                i2 += i3;
                if (i2 > i) {
                    throw new IOException("size");
                }
                byteArrayOutputStream.write(bArr, 0, i3);
            } else {
                return new String(byteArrayOutputStream.toByteArray(), StandardCharsets.UTF_8);
            }
        }
    }

    private static JSONObject toPayload(DfbRosterParser.Data data, long j) throws Exception {
        JSONObject jSONObjectPut = new JSONObject().put("schema", 1).put("source", DfbRosterParser.SOURCE).put("checkedAt", j).put("baseline", false);
        JSONArray jSONArray = new JSONArray();
        JSONArray jSONArray2 = new JSONArray();
        for (DfbRosterParser.Player player : data.roster) {
            jSONArray.put(new JSONObject().put("id", player.id).put("number", player.number).put("name", player.name).put("position", player.position).put("from", player.from).put("until", player.until));
        }
        for (DfbRosterParser.Fixture fixture : data.fixtures) {
            jSONArray2.put(new JSONObject().put("round", fixture.round).put("id", fixture.id).put("home", fixture.home).put("away", fixture.away).put("date", fixture.date).put("time", fixture.time));
        }
        return jSONObjectPut.put("roster", jSONArray).put("fixtures", jSONArray2);
    }

    private static Map<String, JSONObject> players(JSONObject jSONObject) throws Exception {
        LinkedHashMap linkedHashMap = new LinkedHashMap();
        JSONArray jSONArray = jSONObject.getJSONArray("roster");
        for (int i = 0; i < jSONArray.length(); i++) {
            JSONObject jSONObject2 = jSONArray.getJSONObject(i);
            linkedHashMap.put(jSONObject2.getString("id"), jSONObject2);
        }
        return linkedHashMap;
    }

    private static JSONArray changes(JSONObject jSONObject, JSONObject jSONObject2, long j) throws Exception {
        JSONArray jSONArray = new JSONArray();
        if (jSONObject == null) {
            return jSONArray;
        }
        Map<String, JSONObject> mapPlayers = players(jSONObject);
        Map<String, JSONObject> mapPlayers2 = players(jSONObject2);
        for (String str : mapPlayers2.keySet()) {
            JSONObject jSONObject3 = mapPlayers2.get(str);
            JSONObject jSONObject4 = mapPlayers.get(str);
            if (jSONObject4 == null) {
                jSONArray.put(event("added", jSONObject3, j));
            } else if (!jSONObject3.getString("from").equals(jSONObject4.optString("from")) || !jSONObject3.getString("until").equals(jSONObject4.optString("until"))) {
                jSONArray.put(event("term", jSONObject3, j));
            }
        }
        for (String str2 : mapPlayers.keySet()) {
            if (!mapPlayers2.containsKey(str2)) {
                jSONArray.put(event("removed", mapPlayers.get(str2), j));
            }
        }
        JSONArray jSONArrayOptJSONArray = jSONObject.optJSONArray("changes");
        if (jSONArrayOptJSONArray != null) {
            for (int i = 0; i < jSONArrayOptJSONArray.length() && jSONArray.length() < 20; i++) {
                JSONObject jSONObjectOptJSONObject = jSONArrayOptJSONArray.optJSONObject(i);
                if (jSONObjectOptJSONObject != null) {
                    jSONArray.put(jSONObjectOptJSONObject);
                }
            }
        }
        return jSONArray;
    }

    private static JSONObject event(String str, JSONObject jSONObject, long j) throws Exception {
        return new JSONObject().put("kind", str).put("name", jSONObject.getString("name")).put("id", jSONObject.getString("id")).put("from", jSONObject.optString("from")).put("until", jSONObject.optString("until")).put("checkedAt", j);
    }

    private void send(final String str, final String str2) {
        if (this.closed) {
            return;
        }
        this.web.post(new Runnable() { // from class: cn.redhome.fanhub.RosterSync$$ExternalSyntheticLambda1
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m15lambda$1$cnredhomefanhubRosterSync(str, str2);
            }
        });
    }

    /* JADX INFO: renamed from: lambda$1$cn-redhome-fanhub-RosterSync, reason: not valid java name */
    /* synthetic */ void m15lambda$1$cnredhomefanhubRosterSync(String str, String str2) {
        if (this.closed) {
            return;
        }
        this.web.evaluateJavascript("if(window.onSouthRosterSync)window.onSouthRosterSync(" + JSONObject.quote(str) + "," + JSONObject.quote(str2) + ")", null);
    }

    public void close() {
        this.closed = true;
        this.io.shutdownNow();
    }
}
