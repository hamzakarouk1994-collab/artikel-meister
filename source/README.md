# Artikel-Meister – Quellcode

Persönliche Android-App (com.hamza.artikelmeister) zum Lernen von Wort + Artikel (DaF kompakt neu A2, Kurs EGERA Tetouan).
WebView-App (www/) + Java-Hülle (android/) ohne Gradle.

## Arbeitsordner wiederherstellen
```
mkdir -p /home/claude/app /home/claude/gen
cp -r source/* /home/claude/app/ ; mv /home/claude/app/gen/* /home/claude/gen/
cp -r audio /home/claude/app/www/audio      # Tonaufnahmen (aus dem Repo-Root)
cd /home/claude/app && python3 mkdata.py    # vocab.txt -> www/data.js
```
Audio-Index neu schreiben: siehe publish.py / index.js (md5[:10] des Textes).

## Neue Wörter (neue Lektionen)
1. vocab.txt ergänzen (`# N | Datum | Titel`, `n art Wort | Plural | Arabisch`, `v Inf | Perfekt | Arabisch`, `a Wort | Gegenteil | Arabisch`).
2. In mkdata.py `DATA_V` um 1 erhöhen, `python3 mkdata.py`.
3. `node gen/mktexts.js` und `python3 gen/gen.py 0 1` (Piper, Stimme de_DE-thorsten-high von huggingface.co, nur fehlende Dateien), dann www/audio/index.js neu schreiben.
4. `python3 publish.py "Notiz"` -> Repo-Root aktualisiert; commit + push. In der App: Einstellungen › „ابحث عن تحديث".

## Neue App-Version
versionCode/versionName in android/AndroidManifest.xml und APP_VER in www/app.js erhöhen,
Keystore `android/am.keystore` aus dem Projekt-Dokument `claude/artikel-meister.md` (base64) wiederherstellen,
`KS_PASS=… android/build.sh`, dann publish.py + push. **Immer derselbe Schlüssel**, sonst lässt sich das Update nicht installieren.

Voraussetzungen: Android SDK in /home/claude/android-sdk (platforms;android-35, build-tools;35.0.0), Java 21, Node, Python (piper-tts, playwright für t.py), ffmpeg.
