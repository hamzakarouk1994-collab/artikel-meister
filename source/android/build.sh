#!/bin/bash
set -e
SDK=/home/claude/android-sdk; BT=$SDK/build-tools/35.0.0; JAR=$SDK/platforms/android-35/android.jar
cd /home/claude/app/android
rm -rf build && mkdir -p build/res build/gen build/classes build/apk
rm -rf assets/www && mkdir -p assets && cp -r ../www assets/www
$BT/aapt2 compile --dir res -o build/res/res.zip
$BT/aapt2 link -o build/apk/base.apk -I $JAR --manifest AndroidManifest.xml -A assets --java build/gen build/res/res.zip --auto-add-overlay
javac -source 11 -target 11 -nowarn -encoding UTF-8 -classpath $JAR -d build/classes $(find src build/gen -name '*.java') 2>&1 | grep -v "bootstrap\|warning" || true
$BT/d8 --lib $JAR --min-api 26 --output build $(find build/classes -name '*.class')
cd build && cp apk/base.apk unsigned.apk && zip -q -j unsigned.apk classes.dex && cd ..
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk
[ -f am.keystore ] || keytool -genkeypair -keystore am.keystore -alias am -keyalg RSA -keysize 2048 -validity 20000 -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=Hamza Karrouk, O=Artikel-Meister, C=MA" 2>/dev/null
$BT/apksigner sign --ks am.keystore --ks-pass pass:"$KS_PASS" --key-pass pass:"$KS_PASS" --out "Artikel-Meister.apk" build/aligned.apk
$BT/apksigner verify --print-certs "Artikel-Meister.apk" | head -2
ls -la "Artikel-Meister.apk"
