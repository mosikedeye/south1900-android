package cn.redhome.fanhub;

import android.app.Activity;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Iterator;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.BooleanSupplier;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
final class ContentUpdater {
    static final int BASE_REVISION = 1001;
    private volatile ContentManifest active;
    private volatile File activeDir;
    final Activity activity;
    private volatile boolean checking;
    private volatile boolean closed;
    private volatile int downloaded;
    final String endpoint;
    final byte[] key;
    private long lastCheck;
    private volatile String message;
    final int nativeVersion;
    private volatile int pendingRevision;
    final SharedPreferences prefs;
    private volatile int reused;
    final File root;
    private boolean trial;
    final WebView web;
    final Handler main = new Handler(Looper.getMainLooper());
    final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Runnable healthTimeout = new Runnable() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda0
        @Override // java.lang.Runnable
        public final void run() {
            this.f$0.onHealthTimeout();
        }
    };

    /* JADX INFO: Access modifiers changed from: private */
    public void onHealthTimeout() {
        if (!this.closed && this.trial) {
            ContentManifest contentManifest = this.active;
            this.trial = false;
            if (contentManifest != null) {
                this.prefs.edit().putInt("failed-" + this.nativeVersion, contentManifest.revision).commit();
            }
            select(false);
            this.message = "新版启动失败，已恢复上个可用版本";
            this.web.loadUrl("https://appassets.androidplatform.net/index.html?recovery=" + (contentManifest != null ? contentManifest.revision : 0) + "#settings");
        }
    }

    /* JADX WARN: Code duplicated, block: B:18:0x00ad  */
    ContentUpdater(Activity activity, WebView webView) {
        String str = "";
        this.activity = activity;
        this.web = webView;
        this.root = new File(activity.getFilesDir(), "south-content-v1");
        this.root.mkdirs();
        int i = 0;
        this.prefs = activity.getSharedPreferences("south-content-v1", 0);
        byte[] limited = new byte[0];
        try {
            i = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0).versionCode;
            limited = ContentManifest.readLimited(activity.getAssets().open("update-public.der"), 8192L);
            String strTrim = new String(ContentManifest.readLimited(activity.getAssets().open("update-endpoint.txt"), 1024L), StandardCharsets.UTF_8).trim();
            if (!strTrim.isEmpty()) {
                URI uri = new URI(strTrim);
                if ("https".equals(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null && uri.getQuery() == null && uri.getFragment() == null && strTrim.endsWith("/")) {
                    str = strTrim;
                }
            } else {
                str = strTrim;
            }
        } catch (Exception e) {
        }
        this.nativeVersion = i;
        this.key = limited;
        this.endpoint = str;
        select(true);
        this.message = this.endpoint.isEmpty() ? "更新服务尚未开放，当前使用安装包内容" : "等待检查新版本";
    }

    private void select(boolean z) {
        File[] fileArr;
        boolean z2;
        this.active = null;
        this.activeDir = null;
        boolean z3 = false;
        this.trial = false;
        File[] fileArrListFiles = this.root.listFiles(new ContentUpdater$$ExternalSyntheticLambda4());
        if (fileArrListFiles == null) {
            return;
        }
        int i = this.prefs.getInt("failed-" + this.nativeVersion, 0);
        int i2 = this.prefs.getInt("good-" + this.nativeVersion, BASE_REVISION);
        int length = fileArrListFiles.length;
        ContentManifest contentManifest = null;
        File file = null;
        int i3 = 0;
        while (i3 < length) {
            File file2 = fileArrListFiles[i3];
            if (file2.getName().matches("rev-[0-9]+")) {
                try {
                    ContentManifest contentManifest2 = ContentManifest.parse(ContentManifest.readLimited(new FileInputStream(new File(file2, "manifest.signed")), 196608L), this.key);
                    if (!file2.getName().equals("rev-" + contentManifest2.revision) || contentManifest2.revision <= BASE_REVISION || contentManifest2.nativeVersion != this.nativeVersion || contentManifest2.revision == i) {
                        fileArr = fileArrListFiles;
                    } else if (!z && contentManifest2.revision > i2) {
                        fileArr = fileArrListFiles;
                    } else if (contentManifest == null || contentManifest.revision < contentManifest2.revision) {
                        Iterator<ContentManifest.Entry> it = contentManifest2.entries.values().iterator();
                        while (true) {
                            if (!it.hasNext()) {
                                fileArr = fileArrListFiles;
                                z2 = true;
                                break;
                            }
                            ContentManifest.Entry next = it.next();
                            File file3 = new File(file2, next.path);
                            if (file3.isFile()) {
                                fileArr = fileArrListFiles;
                                try {
                                    if (file3.length() == next.size && ContentManifest.matches(ContentManifest.readLimited(new FileInputStream(file3), next.size), next)) {
                                        fileArrListFiles = fileArr;
                                    }
                                } catch (Exception e) {
                                }
                            } else {
                                fileArr = fileArrListFiles;
                            }
                            z2 = false;
                            break;
                        }
                        if (z2) {
                            file = file2;
                            contentManifest = contentManifest2;
                        }
                    } else {
                        fileArr = fileArrListFiles;
                    }
                } catch (Exception e2) {
                    fileArr = fileArrListFiles;
                }
            } else {
                fileArr = fileArrListFiles;
            }
            i3++;
            fileArrListFiles = fileArr;
            z3 = false;
        }
        if (contentManifest != null) {
            this.activeDir = file;
            this.active = contentManifest;
            if (contentManifest.revision > i2) {
                z3 = true;
            }
            this.trial = z3;
        }
    }

    InputStream resource(String str) throws IOException {
        if (!ContentManifest.validPath(str)) {
            throw new IOException("invalid resource path");
        }
        ContentManifest contentManifest = this.active;
        File file = this.activeDir;
        if (contentManifest != null && file != null) {
            if (!contentManifest.entries.containsKey(str)) {
                throw new FileNotFoundException(str);
            }
            return new FileInputStream(new File(file, str));
        }
        return this.activity.getAssets().open("site/" + str);
    }

    private int revision() {
        ContentManifest contentManifest = this.active;
        return contentManifest == null ? BASE_REVISION : contentManifest.revision;
    }

    @JavascriptInterface
    public String status() {
        JSONObject jSONObject = new JSONObject();
        try {
            jSONObject.put("configured", !this.endpoint.isEmpty());
            jSONObject.put("nativeVersion", this.nativeVersion);
            jSONObject.put("revision", revision());
            jSONObject.put("checking", this.checking);
            jSONObject.put("message", this.message);
            jSONObject.put("pending", this.pendingRevision);
            jSONObject.put("reused", this.reused);
            jSONObject.put("downloaded", this.downloaded);
        } catch (Exception e) {
        }
        return jSONObject.toString();
    }

    @JavascriptInterface
    public void ready() {
        this.main.post(new Runnable() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda3
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m1lambda$2$cnredhomefanhubContentUpdater();
            }
        });
    }

    /* JADX INFO: renamed from: lambda$2$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ void m1lambda$2$cnredhomefanhubContentUpdater() {
        if (!this.closed && this.trial && this.active != null) {
            this.main.removeCallbacks(this.healthTimeout);
            this.prefs.edit().putInt("good-" + this.nativeVersion, this.active.revision).commit();
            this.trial = false;
            this.message = "新版内容已生效";
            emit();
        }
    }

    void pageStarted() {
        if (this.trial) {
            this.main.removeCallbacks(this.healthTimeout);
            this.main.postDelayed(this.healthTimeout, 20000L);
        }
    }

    @JavascriptInterface
    public void check() {
        checkNow(true);
    }

    void checkNow(boolean z) {
        synchronized (this) {
            if (!this.closed && !this.endpoint.isEmpty() && !this.checking) {
                long jCurrentTimeMillis = System.currentTimeMillis();
                if (jCurrentTimeMillis - this.lastCheck < (z ? 60000L : 21600000L)) {
                    if (z) {
                        this.message = this.pendingRevision > revision() ? "新版已准备好，下次冷启动生效" : "刚刚检查过，请稍后再试";
                        emit();
                    }
                } else {
                    this.checking = true;
                    this.lastCheck = jCurrentTimeMillis;
                    this.message = "正在检查更新";
                    this.worker.submit(new Runnable() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda2
                        @Override // java.lang.Runnable
                        public final void run() {
                            this.f$0.m2lambda$3$cnredhomefanhubContentUpdater();
                        }
                    });
                    emit();
                }
            }
        }
    }

    /* JADX INFO: renamed from: lambda$3$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ void m2lambda$3$cnredhomefanhubContentUpdater() {
        try {
            try {
                refresh();
            } catch (Exception e) {
                if (!this.closed) {
                    this.message = "更新暂不可用，继续使用当前版本";
                }
            }
        } finally {
            this.checking = false;
            emit();
        }
    }

    private void emit() {
        this.main.post(new Runnable() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda1
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m3lambda$4$cnredhomefanhubContentUpdater();
            }
        });
    }

    /* JADX INFO: renamed from: lambda$4$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ void m3lambda$4$cnredhomefanhubContentUpdater() {
        if (this.closed) {
            return;
        }
        this.web.evaluateJavascript("window.dispatchEvent(new Event('south-content-update'))", null);
    }

    byte[] fetch(String str, long j) throws Exception {
        HttpURLConnection httpURLConnection = (HttpURLConnection) new URL(String.valueOf(this.endpoint) + str).openConnection();
        httpURLConnection.setInstanceFollowRedirects(false);
        httpURLConnection.setConnectTimeout(10000);
        httpURLConnection.setReadTimeout(15000);
        httpURLConnection.setRequestMethod("GET");
        httpURLConnection.setRequestProperty("Accept-Encoding", "identity");
        httpURLConnection.setRequestProperty("Cache-Control", "no-cache");
        try {
            if (this.closed || httpURLConnection.getResponseCode() != 200) {
                throw new IOException("network");
            }
            if (httpURLConnection.getContentLengthLong() > j) {
                throw new IOException("response limit");
            }
            byte[] limited = ContentManifest.readLimited(httpURLConnection.getInputStream(), j);
            httpURLConnection.disconnect();
            return limited;
        } catch (Throwable th) {
            httpURLConnection.disconnect();
            throw th;
        }
    }

    private void refresh() throws Exception {
        final ContentManifest contentManifest = ContentManifest.parse(fetch("latest.signed", 196608L), this.key);
        if (contentManifest.nativeVersion > this.nativeVersion) {
            this.message = "发现需要新版安装包的更新，请等待正式发行";
            return;
        }
        if (contentManifest.revision == this.prefs.getInt("failed-" + this.nativeVersion, 0)) {
            this.message = "新版验证未通过，继续使用上个稳定版本";
            return;
        }
        int iMax = Math.max(Math.max(revision(), this.pendingRevision), this.prefs.getInt("highest-" + this.nativeVersion, BASE_REVISION));
        if (contentManifest.nativeVersion != this.nativeVersion || contentManifest.revision <= iMax) {
            this.message = this.pendingRevision <= revision() ? "当前已是最新可用内容" : "新版已准备好，下次冷启动生效";
            return;
        }
        File file = new File(this.root, "stage-" + contentManifest.revision);
        File file2 = new File(this.root, "rev-" + contentManifest.revision);
        if (file2.exists()) {
            ContentManifest contentManifest2 = ContentManifest.parse(ContentManifest.readLimited(new FileInputStream(new File(file2, "manifest.signed")), 196608L), this.key);
            if (contentManifest2.revision != contentManifest.revision || !Arrays.equals(contentManifest2.signedBytes, contentManifest.signedBytes)) {
                throw new IOException("revision immutable");
            }
            for (ContentManifest.Entry entry : contentManifest.entries.values()) {
                File file3 = new File(file2, entry.path);
                if (!file3.isFile() || !ContentManifest.matches(ContentManifest.readLimited(new FileInputStream(file3), entry.size), entry)) {
                    throw new IOException("incomplete stored revision");
                }
            }
            this.pendingRevision = contentManifest.revision;
            this.message = "新版已准备好，下次冷启动生效";
            return;
        }
        ContentStore.Result resultStage = ContentStore.stage(contentManifest, file, file2, new ContentStore.Source() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda5
            @Override // cn.redhome.fanhub.ContentStore.Source
            public final byte[] read(ContentManifest.Entry entry2) {
                return this.f$0.m4lambda$5$cnredhomefanhubContentUpdater(entry2);
            }
        }, new ContentStore.Source() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda6
            @Override // cn.redhome.fanhub.ContentStore.Source
            public final byte[] read(ContentManifest.Entry entry2) {
                return this.f$0.m5lambda$6$cnredhomefanhubContentUpdater(contentManifest, entry2);
            }
        }, new BooleanSupplier() { // from class: cn.redhome.fanhub.ContentUpdater$$ExternalSyntheticLambda7
            @Override // java.util.function.BooleanSupplier
            public final boolean getAsBoolean() {
                return this.f$0.m6lambda$7$cnredhomefanhubContentUpdater();
            }
        });
        this.prefs.edit().putInt("highest-" + this.nativeVersion, contentManifest.revision).commit();
        this.pendingRevision = contentManifest.revision;
        this.reused = resultStage.reused;
        this.downloaded = resultStage.downloaded;
        this.message = "新版已准备好，下次冷启动生效";
        int i = this.prefs.getInt("good-" + this.nativeVersion, BASE_REVISION);
        File[] fileArrListFiles = this.root.listFiles(new ContentUpdater$$ExternalSyntheticLambda4());
        if (fileArrListFiles != null) {
            for (File file4 : fileArrListFiles) {
                if (file4.getName().matches("rev-[0-9]+")) {
                    try {
                        int i2 = Integer.parseInt(file4.getName().substring(4));
                        if (i2 != contentManifest.revision && i2 != revision() && i2 != i) {
                            erase(file4);
                        }
                    } catch (NumberFormatException e) {
                    }
                }
            }
        }
    }

    /* JADX INFO: renamed from: lambda$5$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ byte[] m4lambda$5$cnredhomefanhubContentUpdater(ContentManifest.Entry entry) throws Exception {
        try {
            return ContentManifest.readLimited(resource(entry.path), entry.size);
        } catch (Exception e) {
            return null;
        }
    }

    /* JADX INFO: renamed from: lambda$6$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ byte[] m5lambda$6$cnredhomefanhubContentUpdater(ContentManifest contentManifest, ContentManifest.Entry entry) throws Exception {
        return fetch("revisions/" + contentManifest.revision + "/" + entry.path, entry.size);
    }

    /* JADX INFO: renamed from: lambda$7$cn-redhome-fanhub-ContentUpdater, reason: not valid java name */
    /* synthetic */ boolean m6lambda$7$cnredhomefanhubContentUpdater() {
        return this.closed;
    }

    private static void erase(File file) {
        File[] fileArrListFiles = file.listFiles();
        if (fileArrListFiles != null) {
            for (File file2 : fileArrListFiles) {
                erase(file2);
            }
        }
        if (file.exists()) {
            file.delete();
        }
    }

    void close() {
        this.closed = true;
        this.main.removeCallbacks(this.healthTimeout);
        this.worker.shutdownNow();
    }
}
