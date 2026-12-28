package io.github.kaiokrr.lightcook;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/** Android shell for LightCOOK: shows the bundled app and adds storage, camera, sharing and updates.
    Written without lambdas so that the older dx tool can build it too. */
public class MainActivity extends Activity {
  static final String HOTE = "appassets.androidplatform.net", ACCUEIL = "https://" + HOTE + "/index.html", VERSIONS = "https://raw.githubusercontent.com/Kaiokrr/LightCOOK/download/";
  private static final int R_IMAGE = 10, R_ENREGISTRER = 12, R_SOURCES = 13;

  private WebView web;
  private FrameLayout racine;
  private volatile boolean anglais = !"fr".equals(Locale.getDefault().getLanguage());
  private boolean pret, telecharge;
  private int haut;
  private String aEnregistrer, texteRecu;
  private volatile List<Uri> recus = new ArrayList<Uri>();
  private boolean aPartager;
  private ValueCallback<Uri[]> choix;
  private Uri photo;
  private File photoFichier;

  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    getWindow().setStatusBarColor(Color.TRANSPARENT);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    racine = new FrameLayout(this);
    setContentView(racine);
    // the app draws under the status bar; at the bottom it stops at the keyboard or the navigation bar
    racine.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
      @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets i) {
        int h, b, g, d;
        if (Build.VERSION.SDK_INT >= 30) {
          android.graphics.Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()), c = i.getInsets(WindowInsets.Type.ime());
          h = s.top; b = Math.max(s.bottom, c.bottom); g = s.left; d = s.right;
        } else { h = i.getSystemWindowInsetTop(); b = i.getSystemWindowInsetBottom(); g = i.getSystemWindowInsetLeft(); d = i.getSystemWindowInsetRight(); }
        v.setPadding(g, 0, d, b);
        haut = Math.round(h / getResources().getDisplayMetrics().density);
        if (pret) js("lcInset(" + haut + ")");
        return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets();
      }
    });
    creerWeb();
    if (etat == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) recevoir(getIntent());
  }

  private void creerWeb() {
    pret = false;
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.fond));
    racine.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setTextZoom(100); // text size is set inside the app
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.addJavascriptInterface(new Pont(), "LC");
    web.setWebViewClient(new Client());
    web.setWebChromeClient(new Chrome());
    web.loadUrl(ACCUEIL);
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); recevoir(i); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { racine.removeAllViews(); web.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    if (!pret) { super.onBackPressed(); return; }
    web.evaluateJavascript("!!(window.lcRetour && lcRetour())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); }
    });
  }

  private void js(final String code) { runOnUiThread(new Runnable() { @Override public void run() { web.evaluateJavascript(code, null); } }); }
  private String tr(String en, String fr) { return anglais ? en : fr; }
  private void dire(String t) { if (pret) js("lcDit(" + JSONObject.quote(t) + ")"); else Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

  // ---------- Shared from another app ----------
  private void recevoir(Intent i) {
    if (i == null || i.getAction() == null) return;
    List<Uri> l = new ArrayList<Uri>();
    if (Intent.ACTION_SEND.equals(i.getAction())) {
      Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
      if (u != null) l.add(u);
      else { CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT); if (t == null) return; texteRecu = t.toString(); }
    } else if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) {
      ArrayList<Uri> p = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
      if (p != null) l.addAll(p);
    } else return;
    // only what the other app hands us, never one of our own files
    List<Uri> ok = new ArrayList<Uri>();
    for (Uri u : l) if ("content".equals(u.getScheme()) && !(getPackageName() + ".fichiers").equals(u.getAuthority()) && ok.size() < 6) ok.add(u);
    recus = ok;
    aPartager = true;
    if (pret) envoyerPartage();
  }

  private void envoyerPartage() {
    if (!aPartager) return;
    aPartager = false;
    js("lcPartage(" + recus.size() + "," + (texteRecu == null ? "''" : JSONObject.quote(texteRecu)) + ")");
    texteRecu = null;
  }

  // ---------- Commands from the app ----------
  private File donnees() { return new File(getFilesDir(), "recettes.json"); }
  private File dossierPhotos() { File d = new File(getFilesDir(), "photos"); d.mkdirs(); return d; }

  static byte[] tout(InputStream i) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] t = new byte[16384]; for (int n; (n = i.read(t)) > 0; ) o.write(t, 0, n); return o.toByteArray(); } finally { i.close(); }
  }

  /** Writes next to the file, then swaps: a crash cannot damage it. */
  static void ecrire(File f, byte[] b) throws IOException {
    File t = new File(f.getPath() + ".tmp");
    FileOutputStream o = new FileOutputStream(t);
    try { o.write(b); o.getFD().sync(); } finally { o.close(); }
    if (!t.renameTo(f)) throw new IOException("renommage");
  }

  private final class Pont {
    @JavascriptInterface public String lire() {
      try { return donnees().exists() ? new String(tout(new FileInputStream(donnees())), StandardCharsets.UTF_8) : ""; } catch (IOException e) { return ""; }
    }

    @JavascriptInterface public void post(final String c, final String d) {
      try {
        if ("ecrire".equals(c)) { ecrire(donnees(), d.getBytes(StandardCharsets.UTF_8)); return; }
        if ("photo".equals(c)) {
          JSONObject o = new JSONObject(d);
          String id = o.getString("id");
          if (id.matches("[\\w-]{1,40}")) ecrire(new File(dossierPhotos(), id + ".jpg"), Base64.decode(o.getString("b64"), Base64.DEFAULT));
          return;
        }
        if ("jeter".equals(c)) { // photos of deleted recipes
          org.json.JSONArray l = new JSONObject(d).getJSONArray("photos");
          for (int i = 0; i < l.length(); i++) if (l.getString(i).matches("[\\w-]{1,40}")) new File(dossierPhotos(), l.getString(i) + ".jpg").delete();
          return;
        }
      } catch (Exception e) { android.util.Log.w("LightCOOK", c, e); dire(tr("The phone could not save", "Le téléphone n’a pas pu enregistrer")); return; }
      runOnUiThread(new Runnable() { @Override public void run() { try { commande(c, d); } catch (Exception e) { android.util.Log.w("LightCOOK", c, e); } } });
    }
  }

  private void commande(String c, String d) throws Exception {
    if ("langue".equals(c)) anglais = "en".equals(d);
    else if ("pret".equals(c)) { pret = true; js("lcInset(" + haut + ")"); envoyerPartage(); }
    else if ("barres".equals(c)) {
      JSONObject o = new JSONObject(d);
      boolean nuit = o.optInt("nuit") == 1;
      int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
      if (o.optInt("haut") == 1) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
      if (!nuit) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      int bas = Color.parseColor(o.getString("bas"));
      getWindow().getDecorView().setSystemUiVisibility(f);
      getWindow().setNavigationBarColor(bas);
      racine.setBackgroundColor(bas);
    }
    else if ("ecran".equals(c)) { if ("1".equals(d)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
    else if ("vibre".equals(c)) { if (d.length() > 0) web.performHapticFeedback("ok".equals(d) && Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.CLOCK_TICK); }
    else if ("partager".equals(c)) {
      JSONObject o = new JSONObject(d);
      startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, o.optString("titre")).putExtra(Intent.EXTRA_TEXT, o.optString("texte")), o.optString("titre")));
    }
    else if ("enregistrer".equals(c)) {
      JSONObject o = new JSONObject(d);
      aEnregistrer = o.getString("texte");
      try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, o.getString("nom")), R_ENREGISTRER); }
      catch (ActivityNotFoundException e) { aEnregistrer = null; dire(tr("No files app found", "Aucune appli de fichiers trouvée")); }
    }
    else if ("maj".equals(c)) telecharger(new JSONObject(d).getString("url"));
  }

  // ---------- Update: downloads the released APK, then opens Android's installer, which checks that the signature is the same ----------
  private void telecharger(final String adresse) {
    if (telecharge) return;
    if (!adresse.regionMatches(true, 0, VERSIONS, 0, VERSIONS.length()) || !adresse.endsWith(".apk")) { js("lcMaj(-2)"); return; }
    telecharge = true;
    new Thread(new Runnable() {
      @Override public void run() {
        File f = AppFiles.maj(MainActivity.this);
        try {
          HttpURLConnection h = (HttpURLConnection) new URL(adresse).openConnection();
          h.setConnectTimeout(15000);
          h.setReadTimeout(30000);
          h.setUseCaches(false);
          if (h.getResponseCode() != 200) throw new IOException("HTTP " + h.getResponseCode());
          long taille = h.getContentLengthLong(), lu = 0;
          int avant = -1;
          f.getParentFile().mkdirs();
          InputStream i = h.getInputStream();
          OutputStream o = new FileOutputStream(f);
          try {
            byte[] t = new byte[32768];
            for (int n; (n = i.read(t)) > 0; ) { o.write(t, 0, n); lu += n; int p = taille > 0 ? (int) (lu * 100 / taille) : 50; if (p != avant) { avant = p; js("lcMaj(" + p + ")"); } }
          } finally { o.close(); i.close(); }
          if (taille > 0 && lu != taille) throw new IOException("incomplet");
          runOnUiThread(new Runnable() { @Override public void run() { js("lcMaj(-1)"); installer(); } });
        } catch (Exception e) { android.util.Log.w("LightCOOK", "maj", e); js("lcMaj(-2)"); }
        finally { telecharge = false; }
      }
    }).start();
  }

  private void installer() {
    if (!getPackageManager().canRequestPackageInstalls()) {
      Toast.makeText(this, tr("Allow LightCOOK to install its update, then come back", "Autorise LightCOOK à installer sa mise à jour, puis reviens"), Toast.LENGTH_LONG).show();
      startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())), R_SOURCES);
      return;
    }
    startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(AppFiles.uri(AppFiles.maj(this)), "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
  }

  // ---------- App files ----------
  private static WebResourceResponse reponse(String type, InputStream i) {
    Map<String, String> h = new HashMap<String, String>();
    h.put("Cache-Control", "no-cache");
    WebResourceResponse r = new WebResourceResponse(type, type.startsWith("text/") ? "utf-8" : null, i);
    r.setStatusCodeAndReasonPhrase(200, "OK");
    r.setResponseHeaders(h);
    return r;
  }

  private static String type(String n) {
    if (n.endsWith(".html")) return "text/html";
    if (n.endsWith(".js")) return "text/javascript";
    if (n.endsWith(".webp")) return "image/webp";
    if (n.endsWith(".jpg")) return "image/jpeg";
    if (n.endsWith(".woff2")) return "font/woff2";
    if (n.endsWith(".txt")) return "text/plain";
    return "application/octet-stream";
  }

  private final class Client extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      if (!HOTE.equals(u.getHost())) return null;
      String p = u.getPath() == null ? "/" : u.getPath();
      try {
        if (p.matches("/perso/[\\w-]{1,40}\\.jpg")) return reponse("image/jpeg", new FileInputStream(new File(dossierPhotos(), p.substring(7))));
        if (p.matches("/partage/\\d")) { Uri x = recus.get(p.charAt(9) - '0'); String t = getContentResolver().getType(x); return reponse(t != null && t.startsWith("image/") && !t.endsWith("*") ? t : "image/jpeg", getContentResolver().openInputStream(x)); }
        if (!p.contains("..")) return reponse(type(p), getAssets().open("app" + ("/".equals(p) ? "/index.html" : p)));
      } catch (Exception e) { if (!p.endsWith("favicon.ico")) android.util.Log.w("LightCOOK", p + " " + e); }
      return new WebResourceResponse("text/plain", "utf-8", 404, "Introuvable", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (HOTE.equals(r.getUrl().getHost())) return false;
      try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException ignore) { }
      return true;
    }

    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { racine.removeView(v); v.destroy(); creerWeb(); return true; }
  }

  private final class Chrome extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (choix != null) choix.onReceiveValue(null);
      choix = cb;
      photo = null;
      boolean image = false;
      for (String t : p.getAcceptTypes()) image |= t != null && t.startsWith("image");
      Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
      if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
      Intent menu = Intent.createChooser(i, image ? tr("Choose an image", "Choisir une image") : tr("Choose the backup", "Choisir la sauvegarde"));
      if (image) menu.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { intentPhoto() });
      try { startActivityForResult(menu, R_IMAGE); } catch (ActivityNotFoundException e) { rendre(null); }
      return true;
    }
  }

  private Intent intentPhoto() {
    File dossier = new File(getCacheDir(), "photos");
    dossier.mkdirs();
    File[] vieux = dossier.listFiles();
    if (vieux != null) for (File f : vieux) f.delete();
    photoFichier = new File(dossier, "photo-" + System.currentTimeMillis() + ".jpg");
    photo = AppFiles.uri(photoFichier);
    Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
    i.setClipData(ClipData.newRawUri("photo", photo));
    return i;
  }

  private void rendre(Uri[] u) { if (choix != null) { choix.onReceiveValue(u); choix = null; } }

  @Override protected void onActivityResult(int code, int res, Intent data) {
    super.onActivityResult(code, res, data);
    if (code == R_SOURCES) { if (getPackageManager().canRequestPackageInstalls()) installer(); return; }
    if (code == R_IMAGE) {
      List<Uri> l = new ArrayList<Uri>();
      if (res == RESULT_OK) {
        ClipData c = data == null ? null : data.getClipData();
        if (c != null) for (int k = 0; k < c.getItemCount(); k++) { if (c.getItemAt(k).getUri() != null) l.add(c.getItemAt(k).getUri()); }
        else if (data != null && data.getData() != null) l.add(data.getData());
        if (l.isEmpty() && photo != null && photoFichier != null && photoFichier.length() > 0) l.add(photo);
      }
      if (!l.isEmpty()) recus = l; // also readable at /partage/0, /partage/1... if the web view cannot open them
      rendre(l.isEmpty() ? null : l.toArray(new Uri[0]));
    } else if (code == R_ENREGISTRER) {
      if (res == RESULT_OK && data != null && data.getData() != null && aEnregistrer != null) {
        try { OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt"); try { o.write(aEnregistrer.getBytes(StandardCharsets.UTF_8)); } finally { o.close(); } dire(tr("Backup saved", "Sauvegarde enregistrée")); }
        catch (Exception e) { dire(tr("Could not save", "Enregistrement impossible")); }
      }
      aEnregistrer = null;
    }
  }
}
