package com.workpulse.app;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Older Android WebViews report env(safe-area-inset-*) as 0 even when the
        // status bar overlays the page, so pass the real status bar height to CSS.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                String js = "document.documentElement.style.setProperty('--native-safe-top','" + barHeight("status_bar_height") + "px');";
                webView.evaluateJavascript(js, null);
            }
        });
    }

    /** System bar height in CSS px, read from the framework dimension resources. */
    private int barHeight(String name) {
        int id = getResources().getIdentifier(name, "dimen", "android");
        if (id == 0) return 0;
        float density = getResources().getDisplayMetrics().density;
        return Math.round(getResources().getDimensionPixelSize(id) / density);
    }
}
