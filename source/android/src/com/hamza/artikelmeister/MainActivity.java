package com.hamza.artikelmeister;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import android.provider.Settings;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONObject;

public class MainActivity extends Activity {
    WebView web;
    TextToSpeech tts;
    boolean ttsReady = false;
    String pendingBackup = null;
    static final int REQ_SAVE = 41, REQ_OPEN = 42;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.rgb(244, 246, 250));
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        String mode = getIntent().getStringExtra("mode");
        web.loadUrl("file:///android_asset/www/index.html" + (mode != null ? "#" + mode : ""));
        tts = new TextToSpeech(this, st -> {
            if (st == TextToSpeech.SUCCESS) { tts.setLanguage(Locale.GERMAN); tts.setSpeechRate(0.9f); ttsReady = true; }
        });
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        AlarmReceiver.ensureChannel(this);
        Scheduler.scheduleAll(this);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String mode = i.getStringExtra("mode");
        if (mode != null) web.evaluateJavascript("window.openMode && openMode('" + mode.replaceAll("[^a-z]", "") + "')", null);
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(view==='home')", v -> {
            if ("true".equals(v)) MainActivity.super.onBackPressed();
            else web.evaluateJavascript("go('home')", null);
        });
    }

    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); super.onDestroy(); }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (res != RESULT_OK || data == null || data.getData() == null) {
            if (req == REQ_SAVE) web.evaluateJavascript("onBackupSaved(false)", null);
            return;
        }
        Uri u = data.getData();
        try {
            if (req == REQ_SAVE && pendingBackup != null) {
                OutputStream os = getContentResolver().openOutputStream(u, "wt");
                os.write(pendingBackup.getBytes(StandardCharsets.UTF_8)); os.close();
                pendingBackup = null;
                web.evaluateJavascript("onBackupSaved(true)", null);
            } else if (req == REQ_OPEN) {
                InputStream is = getContentResolver().openInputStream(u);
                BufferedReader r = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
                StringBuilder sb = new StringBuilder(); String line;
                while ((line = r.readLine()) != null) sb.append(line).append('\n');
                r.close();
                web.evaluateJavascript("onBackup(" + JSONObject.quote(sb.toString()) + ")", null);
            }
        } catch (Exception e) {
            Toast.makeText(this, "خطأ في الملف", Toast.LENGTH_SHORT).show();
        }
    }

    void done(String cb, boolean ok, String txt) {
        String js = "window.__cb(" + JSONObject.quote(cb) + "," + ok + "," + JSONObject.quote(txt) + ")";
        runOnUiThread(() -> web.evaluateJavascript(js, null));
    }
    static HttpURLConnection open(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(60000); c.setInstanceFollowRedirects(true);
        if (c.getResponseCode() != 200) throw new Exception("http " + c.getResponseCode());
        return c;
    }
    static byte[] fetch(String url) throws Exception {
        HttpURLConnection c = open(url);
        InputStream is = c.getInputStream(); java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[16384]; int n; while ((n = is.read(buf)) > 0) bo.write(buf, 0, n); is.close();
        return bo.toByteArray();
    }
    static void save(String url, File f) throws Exception {
        HttpURLConnection c = open(url);
        File tmp = new File(f.getPath() + ".part");
        InputStream is = c.getInputStream(); FileOutputStream os = new FileOutputStream(tmp);
        byte[] buf = new byte[65536]; int n; while ((n = is.read(buf)) > 0) os.write(buf, 0, n); os.close(); is.close();
        if (!tmp.renameTo(f)) throw new Exception("rename");
    }

    class Bridge {
        @JavascriptInterface public void speak(String text) {
            if (ttsReady) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "am");
        }
        @JavascriptInterface public void setSchedule(String json) {
            try {
                JSONObject o = new JSONObject(json);
                Scheduler.prefs(MainActivity.this).edit()
                    .putInt("lh", o.getInt("lh")).putInt("lm", o.getInt("lm"))
                    .putInt("rh", o.getInt("rh")).putInt("rm", o.getInt("rm"))
                    .putInt("th", o.getInt("th")).putInt("tm", o.getInt("tm"))
                    .putInt("td", o.getInt("td")).apply();
                Scheduler.scheduleAll(MainActivity.this);
            } catch (Exception e) { }
        }
        @JavascriptInterface public String packDir() { return "file://" + new File(getFilesDir(), "pack").getAbsolutePath() + "/"; }
        @JavascriptInterface public int appVersion() {
            try { return (int) getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode(); } catch (Exception e) { return 0; }
        }
        @JavascriptInterface public void httpGet(String url, String cb) {
            new Thread(() -> {
                try { byte[] b = fetch(url); done(cb, true, new String(b, StandardCharsets.UTF_8)); }
                catch (Exception e) { done(cb, false, ""); }
            }).start();
        }
        @JavascriptInterface public void download(String url, String rel, String cb) {
            new Thread(() -> {
                try {
                    File f = new File(new File(getFilesDir(), "pack"), rel.replace("..", ""));
                    f.getParentFile().mkdirs();
                    save(url, f); done(cb, true, "");
                } catch (Exception e) { done(cb, false, ""); }
            }).start();
        }
        @JavascriptInterface public void installApk(String url, String cb) {
            if (!getPackageManager().canRequestPackageInstalls()) {
                runOnUiThread(() -> startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))));
                done(cb, false, "perm"); return;
            }
            new Thread(() -> {
                try {
                    File f = new File(getFilesDir(), "update.apk");
                    save(url, f);
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(Uri.parse("content://com.hamza.artikelmeister.apk/update.apk"), "application/vnd.android.package-archive");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    runOnUiThread(() -> startActivity(i));
                    done(cb, true, "");
                } catch (Exception e) { done(cb, false, "net"); }
            }).start();
        }
        @JavascriptInterface public void testNotification() { AlarmReceiver.show(MainActivity.this, "review"); }
        @JavascriptInterface public void saveBackup(String name, String json) {
            pendingBackup = json;
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(i, REQ_SAVE);
            });
        }
        @JavascriptInterface public void loadBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, REQ_OPEN);
            });
        }
    }
}
