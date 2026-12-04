package id.laravelia.doktercilik;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;

/**
 * Game Dokter Cilik: hasil build React (assets/) dibuka di WebView layar penuh, tanpa internet.
 * Internet hanya dipakai untuk cek pembaruan APK dari GitHub Releases.
 */
public class MainActivity extends Activity {

    private static final String URL_GAME = "https://appassets.androidplatform.net/assets/index.html";
    private static final String PREFS = "dokter_cilik";
    private static final String KEY_SKIP_VER = "update_skip_version";
    private static final String KEY_SKIP_AT = "update_skip_at";
    private static final long SNOOZE = 12 * 3600_000L;

    private WebView web;
    private final AppUpdater updater = new AppUpdater();
    private AppUpdater.Release pending;
    private AlertDialog dialog;
    private boolean updating, waitingPermission, destroyed;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // tombol volume = volume suara game
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#CDEFEA"));
        setContentView(web);
        layarPenuh();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // buku stiker (localStorage)
        s.setMediaPlaybackRequiresUserGesture(false); // suara narator
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            /** Mesin tampilan WebView berhenti (mis. memori HP penuh): muat ulang, jangan layar putih. */
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !"appassets.androidplatform.net".equals(request.getUrl().getHost()); // tidak keluar dari game
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(URL_GAME);

        cekPembaruan();
    }

    private void layarPenuh() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) layarPenuh();
    }

    /** Tombol kembali Android: tanya dulu agar anak tidak keluar tanpa sengaja. */
    @Override
    public void onBackPressed() {
        new AlertDialog.Builder(this)
                .setMessage("Keluar dari Dokter Cilik?")
                .setPositiveButton("Keluar", (d, w) -> finish())
                .setNegativeButton("Main lagi", null)
                .show();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        ingatkanVolume();
        if (waitingPermission) {
            waitingPermission = false;
            if (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls()) mulaiPembaruan();
        }
    }

    @Override
    protected void onDestroy() {
        destroyed = true;
        tutupDialog();
        updater.cleanup(this);
        web.destroy();
        super.onDestroy();
    }

    /** Volume media kecil (kurang dari 40%): beri tahu agar suara dokter terdengar. */
    private void ingatkanVolume() {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return;
        int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        if (max > 0 && am.getStreamVolume(AudioManager.STREAM_MUSIC) * 10 < max * 4) {
            Toast.makeText(this, "🔈 Suara HP kecil. Tekan tombol volume ATAS agar suara dokter terdengar.", Toast.LENGTH_LONG).show();
        }
    }

    // ---------------- Pembaruan otomatis ----------------

    private String versi() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "1.0";
        }
    }

    private void cekPembaruan() {
        SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
        updater.checkAsync(this, versi(), rel -> runOnUiThread(() -> {
            if (destroyed || rel == null || updating) return;
            boolean tunda = rel.version.equals(p.getString(KEY_SKIP_VER, ""))
                    && System.currentTimeMillis() - p.getLong(KEY_SKIP_AT, 0) < SNOOZE;
            if (tunda) return;
            pending = rel;
            String ukuran = rel.size > 0 ? String.format(Locale.US, " (%.1f MB)", rel.size / 1048576.0) : "";
            dialog = new AlertDialog.Builder(this)
                    .setTitle("Pembaruan Dokter Cilik")
                    .setMessage("Versi baru v" + rel.version + ukuran + " tersedia.\nVersi sekarang v" + versi() + ".")
                    .setPositiveButton("Perbarui", (d, w) -> mulaiPembaruan())
                    .setNegativeButton("Nanti", (d, w) -> p.edit().putString(KEY_SKIP_VER, rel.version)
                            .putLong(KEY_SKIP_AT, System.currentTimeMillis()).apply())
                    .show();
        }));
    }

    private void mulaiPembaruan() {
        if (updating || pending == null) return;
        updating = true;
        TextView msg = new TextView(this);
        int pad = Math.round(24 * getResources().getDisplayMetrics().density);
        msg.setPadding(pad, pad / 2, pad, 0);
        msg.setTextSize(16);
        msg.setText("Menyiapkan unduhan…");
        dialog = new AlertDialog.Builder(this).setTitle("Memperbarui v" + pending.version).setView(msg).setCancelable(false).show();
        updater.downloadAndInstall(this, pending, new AppUpdater.InstallCallback() {
            @Override
            public void onNeedInstallPermission() {
                runOnUiThread(() -> {
                    if (destroyed) return;
                    updating = false;
                    tutupDialog();
                    dialog = new AlertDialog.Builder(MainActivity.this)
                            .setTitle("Izinkan pemasangan")
                            .setMessage("Sekali saja: aktifkan \"Izinkan dari sumber ini\" untuk Dokter Cilik, lalu tekan kembali.")
                            .setNegativeButton("Batal", null)
                            .setPositiveButton("Buka Setelan", (d, w) -> {
                                try {
                                    waitingPermission = true;
                                    startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                                } catch (ActivityNotFoundException e) {
                                    waitingPermission = false;
                                }
                            })
                            .show();
                });
            }

            @Override
            public void onProgress(int pct) {
                runOnUiThread(() -> { if (!destroyed && updating) msg.setText(pct >= 0 ? "Mengunduh… " + pct + "%" : "Mengunduh…"); });
            }

            @Override
            public void onPromptShown() {
                runOnUiThread(() -> { if (!destroyed) tutupDialog(); });
            }

            @Override
            public void onFinished(boolean success, String error) {
                runOnUiThread(() -> {
                    if (destroyed) return;
                    updating = false;
                    tutupDialog();
                    if (!success && error != null) Toast.makeText(MainActivity.this, "Pembaruan gagal: " + error, Toast.LENGTH_LONG).show();
                });
            }
        });
    }

    private void tutupDialog() {
        if (dialog != null && dialog.isShowing()) {
            try { dialog.dismiss(); } catch (Exception ignored) {}
        }
        dialog = null;
    }
}
