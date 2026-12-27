package cn.redhome.fanhub;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;

/* JADX INFO: loaded from: classes.dex */
public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/index.html";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ROUTE_EXTRA = "south_route";
    private boolean brandExitQueued;
    private BrandLaunchView brandSplash;
    private long brandSplashStarted;
    private ContentUpdater contentUpdater;
    private boolean darkTheme;
    private boolean initialPageReady;
    private ReminderEngine reminders;
    private FrameLayout root;
    private RosterSync rosterSync;
    private ToolsBridge tools;
    private WebView web;
    private static final int PAPER = Color.rgb(247, 246, 242);
    private static final int DARK_PAPER = Color.rgb(20, 20, 22);

    @Override // android.app.Activity
    public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        this.darkTheme = getPreferences(0).getBoolean("lastDark", "dark".equals(systemTheme()));
        this.root = new FrameLayout(this);
        this.root.setBackgroundColor(this.darkTheme ? DARK_PAPER : PAPER);
        this.web = new WebView(this);
        this.web.setBackgroundColor(this.darkTheme ? DARK_PAPER : PAPER);
        this.root.addView(this.web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(this.root);
        if (bundle == null) {
            showBrandSplash();
        }
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setStatusBarColor(0);
            getWindow().setNavigationBarColor(0);
            WindowInsetsController insetsController = getWindow().getInsetsController();
            if (insetsController != null) {
                insetsController.setSystemBarsAppearance(24, 24);
            }
            this.root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda4
                @Override // android.view.View.OnApplyWindowInsetsListener
                public final WindowInsets onApplyWindowInsets(View view, WindowInsets windowInsets) {
                    return MainActivity.lambda$0(view, windowInsets);
                }
            });
            this.root.requestApplyInsets();
        } else {
            getWindow().setStatusBarColor(PAPER);
            getWindow().setNavigationBarColor(PAPER);
            getWindow().getDecorView().setSystemUiVisibility(8208);
        }
        WebSettings settings = this.web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(String.valueOf(settings.getUserAgentString()) + " South1900/3.3.1 (personal fan app)");
        if (Build.VERSION.SDK_INT >= 33) {
            settings.setAlgorithmicDarkeningAllowed(false);
        }
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(1);
        settings.setSafeBrowsingEnabled(true);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        this.web.setWebChromeClient(new WebChromeClient());
        this.reminders = new ReminderEngine(this);
        this.web.addJavascriptInterface(this.reminders, "SouthReminders");
        this.rosterSync = new RosterSync(this, this.web);
        this.web.addJavascriptInterface(this.rosterSync, "SouthRoster");
        this.contentUpdater = new ContentUpdater(this, this.web);
        final ContentUpdater contentUpdater = this.contentUpdater;
        contentUpdater.getClass();
        this.tools = new ToolsBridge(this, new ToolsBridge.AssetReader() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda5
            @Override // cn.redhome.fanhub.ToolsBridge.AssetReader
            public final InputStream open(String str) {
                return contentUpdater.resource(str);
            }
        });
        this.tools.restoreState(bundle);
        this.web.addJavascriptInterface(this.tools, "SouthTools");
        this.web.addJavascriptInterface(new ChromeBridge(), "SouthChrome");
        this.web.addJavascriptInterface(this.contentUpdater, "SouthUpdates");
        this.web.setWebViewClient(new WebViewClient() { // from class: cn.redhome.fanhub.MainActivity.1
            @Override // android.webkit.WebViewClient
            public void onPageStarted(WebView webView, String str, Bitmap bitmap) {
                if (MainActivity.isLocal(Uri.parse(str)) && MainActivity.this.contentUpdater != null) {
                    MainActivity.this.contentUpdater.pageStarted();
                }
            }

            @Override // android.webkit.WebViewClient
            public void onPageFinished(WebView webView, String str) {
                super.onPageFinished(webView, str);
                if (MainActivity.isLocal(Uri.parse(str))) {
                    MainActivity.this.initialPageReady = true;
                    MainActivity.this.hideBrandSplash();
                }
            }

            @Override // android.webkit.WebViewClient
            public void onReceivedError(WebView webView, WebResourceRequest webResourceRequest, WebResourceError webResourceError) {
                if (!webResourceRequest.isForMainFrame()) {
                    return;
                }
                MainActivity.this.hideBrandSplash();
            }

            @Override // android.webkit.WebViewClient
            public WebResourceResponse shouldInterceptRequest(WebView webView, WebResourceRequest webResourceRequest) {
                Uri url = webResourceRequest.getUrl();
                if (!MainActivity.isLocal(url)) {
                    if ("https".equalsIgnoreCase(url.getScheme()) && "api.openligadb.de".equalsIgnoreCase(url.getHost()) && "GET".equals(webResourceRequest.getMethod())) {
                        return null;
                    }
                    return MainActivity.missing(403, "Forbidden");
                }
                return MainActivity.this.localResource(url);
            }

            @Override // android.webkit.WebViewClient
            public boolean shouldOverrideUrlLoading(WebView webView, WebResourceRequest webResourceRequest) {
                Uri url = webResourceRequest.getUrl();
                if (MainActivity.isLocal(url)) {
                    return false;
                }
                if (webResourceRequest.isForMainFrame() && "https".equalsIgnoreCase(url.getScheme())) {
                    try {
                        MainActivity.this.startActivity(new Intent("android.intent.action.VIEW", url));
                        return true;
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "无法打开外部链接", 0).show();
                        return true;
                    }
                }
                return true;
            }
        });
        applyTheme(this.darkTheme);
        if (bundle == null || this.web.restoreState(bundle) == null) {
            this.web.loadUrl(intentUrl(getIntent()));
        }
    }

    static /* synthetic */ WindowInsets lambda$0(View view, WindowInsets windowInsets) {
        Insets insets = windowInsets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
        return windowInsets;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public String systemTheme() {
        return (getResources().getConfiguration().uiMode & 48) == 32 ? "dark" : "light";
    }

    public final class ChromeBridge {
        public ChromeBridge() {
        }

        @JavascriptInterface
        public String systemTheme() {
            return MainActivity.this.systemTheme();
        }

        @JavascriptInterface
        public void setTheme(final String str) {
            if ("dark".equals(str) || "light".equals(str)) {
                MainActivity.this.runOnUiThread(new Runnable() { // from class: cn.redhome.fanhub.MainActivity$ChromeBridge$$ExternalSyntheticLambda0
                    @Override // java.lang.Runnable
                    public final void run() {
                        this.f$0.m11lambda$0$cnredhomefanhubMainActivity$ChromeBridge(str);
                    }
                });
            }
        }

        /* JADX INFO: renamed from: lambda$0$cn-redhome-fanhub-MainActivity$ChromeBridge, reason: not valid java name */
        /* synthetic */ void m11lambda$0$cnredhomefanhubMainActivity$ChromeBridge(String str) {
            if (MainActivity.this.isDestroyed()) {
                return;
            }
            MainActivity.this.applyTheme("dark".equals(str));
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void applyTheme(boolean z) {
        this.darkTheme = z;
        int i = z ? DARK_PAPER : PAPER;
        getPreferences(0).edit().putBoolean("lastDark", z).apply();
        getWindow().setBackgroundDrawable(new ColorDrawable(i));
        if (this.root != null) {
            this.root.setBackgroundColor(i);
        }
        if (this.web != null) {
            this.web.setBackgroundColor(i);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController insetsController = getWindow().getInsetsController();
            if (insetsController != null) {
                insetsController.setSystemBarsAppearance(z ? 0 : 24, 24);
                return;
            }
            return;
        }
        getWindow().setStatusBarColor(i);
        getWindow().setNavigationBarColor(i);
        getWindow().getDecorView().setSystemUiVisibility(z ? 0 : 8208);
    }

    @Override // android.app.Activity, android.content.ComponentCallbacks
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        if (this.web != null) {
            this.web.evaluateJavascript("window.dispatchEvent(new Event('south-system-theme-changed'))", null);
        }
    }

    private void showBrandSplash() {
        this.brandSplash = new BrandLaunchView(this);
        this.brandExitQueued = false;
        final BrandLaunchView brandLaunchView = this.brandSplash;
        this.root.addView(brandLaunchView, new FrameLayout.LayoutParams(-1, -1));
        this.brandSplashStarted = SystemClock.uptimeMillis();
        brandLaunchView.play();
        brandLaunchView.postDelayed(new Runnable() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda0
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m7lambda$2$cnredhomefanhubMainActivity(brandLaunchView);
            }
        }, 1400L);
    }

    /* JADX INFO: renamed from: lambda$2$cn-redhome-fanhub-MainActivity, reason: not valid java name */
    /* synthetic */ void m7lambda$2$cnredhomefanhubMainActivity(BrandLaunchView brandLaunchView) {
        if (this.brandSplash == brandLaunchView) {
            hideBrandSplash(true);
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void hideBrandSplash() {
        hideBrandSplash(false);
    }

    private void hideBrandSplash(boolean z) {
        final BrandLaunchView brandLaunchView = this.brandSplash;
        if (brandLaunchView == null) {
            return;
        }
        if (!z && this.initialPageReady && brandLaunchView.motionEnabled) {
            long jUptimeMillis = 440 - (SystemClock.uptimeMillis() - this.brandSplashStarted);
            if (jUptimeMillis > 0) {
                if (!this.brandExitQueued) {
                    this.brandExitQueued = true;
                    brandLaunchView.postDelayed(new Runnable() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda1
                        @Override // java.lang.Runnable
                        public final void run() {
                            this.f$0.m8lambda$3$cnredhomefanhubMainActivity(brandLaunchView);
                        }
                    }, jUptimeMillis);
                    return;
                }
                return;
            }
        }
        this.brandSplash = null;
        this.brandExitQueued = false;
        if (this.initialPageReady && brandLaunchView.motionEnabled && !z) {
            brandLaunchView.animate().alpha(0.0f).setDuration(160L).withEndAction(new Runnable() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda2
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m9lambda$4$cnredhomefanhubMainActivity(brandLaunchView);
                }
            }).start();
        } else {
            this.root.removeView(brandLaunchView);
        }
    }

    /* JADX INFO: renamed from: lambda$3$cn-redhome-fanhub-MainActivity, reason: not valid java name */
    /* synthetic */ void m8lambda$3$cnredhomefanhubMainActivity(BrandLaunchView brandLaunchView) {
        if (this.brandSplash == brandLaunchView) {
            hideBrandSplash(false);
        }
    }

    /* JADX INFO: renamed from: lambda$4$cn-redhome-fanhub-MainActivity, reason: not valid java name */
    /* synthetic */ void m9lambda$4$cnredhomefanhubMainActivity(BrandLaunchView brandLaunchView) {
        this.root.removeView(brandLaunchView);
    }

    private static String intentUrl(Intent intent) {
        String stringExtra = intent == null ? null : intent.getStringExtra(ROUTE_EXTRA);
        if ("fixtures".equals(stringExtra) || "more".equals(stringExtra) || "news".equals(stringExtra) || "materials".equals(stringExtra) || "roster-history".equals(stringExtra)) {
            return "https://appassets.androidplatform.net/index.html#" + stringExtra;
        }
        return HOME;
    }

    @Override // android.app.Activity
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (this.web == null || intent == null || !intent.hasExtra(ROUTE_EXTRA)) {
            return;
        }
        this.web.loadUrl(intentUrl(intent));
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static boolean isLocal(Uri uri) {
        if ("https".equalsIgnoreCase(uri.getScheme()) && HOST.equalsIgnoreCase(uri.getHost())) {
            return uri.getPort() == -1 || uri.getPort() == 443;
        }
        return false;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public WebResourceResponse localResource(Uri uri) {
        String path = uri.getPath();
        if (path == null || "/".equals(path)) {
            path = "/index.html";
        }
        if (path.startsWith("/") && path.indexOf(92) < 0) {
            if (path.indexOf(0) < 0) {
                for (String str : path.split("/")) {
                    if ("..".equals(str) || ".".equals(str)) {
                        return missing(403, "Forbidden");
                    }
                }
                try {
                    InputStream inputStreamOpen = this.contentUpdater == null ? getAssets().open("site" + path) : this.contentUpdater.resource(path.substring(1));
                    String strMime = mime(path);
                    String str2 = (strMime.startsWith("text/") || strMime.equals("application/javascript") || strMime.equals("application/json") || strMime.equals("image/svg+xml")) ? "UTF-8" : null;
                    HashMap map = new HashMap();
                    map.put("Cache-Control", "no-cache");
                    map.put("X-Content-Type-Options", "nosniff");
                    return new WebResourceResponse(strMime, str2, 200, "OK", map, inputStreamOpen);
                } catch (IOException e) {
                    return missing(404, "Not Found");
                }
            }
        }
        return missing(403, "Forbidden");
    }

    static String mime(String str) {
        String lowerCase = str.toLowerCase(Locale.ROOT);
        if (lowerCase.endsWith(".html")) {
            return "text/html";
        }
        if (lowerCase.endsWith(".css")) {
            return "text/css";
        }
        if (lowerCase.endsWith(".js")) {
            return "application/javascript";
        }
        if (lowerCase.endsWith(".json")) {
            return "application/json";
        }
        if (lowerCase.endsWith(".svg")) {
            return "image/svg+xml";
        }
        if (lowerCase.endsWith(".jpg") || lowerCase.endsWith(".jpeg")) {
            return "image/jpeg";
        }
        if (lowerCase.endsWith(".png")) {
            return "image/png";
        }
        if (lowerCase.endsWith(".webp")) {
            return "image/webp";
        }
        if (lowerCase.endsWith(".woff")) {
            return "font/woff";
        }
        if (lowerCase.endsWith(".woff2")) {
            return "font/woff2";
        }
        if (lowerCase.endsWith(".ttf")) {
            return "font/ttf";
        }
        return lowerCase.endsWith(".txt") ? "text/plain" : "application/octet-stream";
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static WebResourceResponse missing(int i, String str) {
        return new WebResourceResponse("text/plain", "UTF-8", i, str, new HashMap(), new ByteArrayInputStream(str.getBytes(StandardCharsets.UTF_8)));
    }

    @Override // android.app.Activity
    protected void onSaveInstanceState(Bundle bundle) {
        super.onSaveInstanceState(bundle);
        if (this.tools != null) {
            this.tools.saveState(bundle);
        }
        this.web.saveState(bundle);
    }

    @Override // android.app.Activity
    protected void onResume() {
        super.onResume();
        ReminderEngine.setForeground(true);
        if (this.web != null) {
            this.web.onResume();
        }
        if (this.reminders != null) {
            this.reminders.restore();
        }
        if (this.contentUpdater != null) {
            this.contentUpdater.checkNow(false);
        }
    }

    @Override // android.app.Activity
    protected void onActivityResult(int i, int i2, Intent intent) {
        super.onActivityResult(i, i2, intent);
        if (this.tools != null) {
            this.tools.onActivityResult(i, i2, intent);
        }
    }

    @Override // android.app.Activity
    public void onRequestPermissionsResult(int i, String[] strArr, int[] iArr) {
        super.onRequestPermissionsResult(i, strArr, iArr);
        if (this.reminders != null) {
            this.reminders.restore();
        }
        if (this.web != null) {
            this.web.evaluateJavascript("window.dispatchEvent(new Event('south-notification-permission'))", null);
        }
    }

    @Override // android.app.Activity
    protected void onPause() {
        ReminderEngine.setForeground(false);
        if (this.web != null) {
            this.web.onPause();
        }
        super.onPause();
    }

    @Override // android.app.Activity
    public void onBackPressed() {
        if (this.web == null) {
            super.onBackPressed();
        } else {
            this.web.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');if(d){d.close();return true;}return false;})()", new ValueCallback() { // from class: cn.redhome.fanhub.MainActivity$$ExternalSyntheticLambda3
                @Override // android.webkit.ValueCallback
                public final void onReceiveValue(Object obj) {
                    this.f$0.m10lambda$5$cnredhomefanhubMainActivity((String) obj);
                }
            });
        }
    }

    /* JADX INFO: renamed from: lambda$5$cn-redhome-fanhub-MainActivity, reason: not valid java name */
    /* synthetic */ void m10lambda$5$cnredhomefanhubMainActivity(String str) {
        if ("true".equals(str)) {
            return;
        }
        if (!this.web.canGoBack()) {
            if (this.web.getUrl() == null || !this.web.getUrl().contains("#") || this.web.getUrl().endsWith("#home")) {
                super.onBackPressed();
                return;
            } else {
                this.web.loadUrl("https://appassets.androidplatform.net/index.html#home");
                return;
            }
        }
        this.web.goBack();
    }

    @Override // android.app.Activity
    protected void onDestroy() {
        hideBrandSplash(true);
        if (this.contentUpdater != null) {
            this.contentUpdater.close();
        }
        if (this.rosterSync != null) {
            this.rosterSync.close();
        }
        if (this.tools != null) {
            this.tools.close();
        }
        if (this.web != null) {
            this.root.removeView(this.web);
            this.web.destroy();
            this.web = null;
        }
        super.onDestroy();
    }
}
