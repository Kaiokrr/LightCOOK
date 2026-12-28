#!/bin/bash
# Builds LightCOOK.apk. Works with the Android SDK (ANDROID_HOME) or with the Ubuntu packages aapt, zipalign, apksigner, dalvik-exchange.
# PLATEFORME = android.jar; CLE = signing key file (.p12); CLE_MDP = its password.
set -euo pipefail
cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
V=$(sed -n "s/.*VERSION = '\([0-9.]*\)'.*/\1/p" app/version.js); IFS=. read -r A B C <<< "$V.0.0"; CODE=$((100000 + A * 10000 + B * 100 + ${C%%.*})) # above the numbers used before the first public version
if [ -n "${ANDROID_HOME:-}" ]; then PATH="$(ls -d "$ANDROID_HOME"/build-tools/3[4-6]* | sort -V | tail -1):$PATH"; PLATEFORME=${PLATEFORME:-$(ls "$ANDROID_HOME"/platforms/android-3[4-6]/android.jar | sort -V | head -1)}; fi
rm -rf build && mkdir -p build/{res,gen,classes,dex,assets} && cp -r app build/assets/app
aapt2 compile --dir android/res -o build/res.zip
aapt2 link -I "$PLATEFORME" --manifest android/AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 --version-code "$CODE" --version-name "$V" --java build/gen -A build/assets -0 bin -0 webp -0 woff2 -o build/base.apk build/res.zip
javac -encoding UTF-8 --release 8 -nowarn -Xlint:-options -cp "$PLATEFORME" -d build/classes $(find android/java build/gen -name '*.java') 2>&1 | grep -v '^Note:' || true
if command -v d8 >/dev/null; then d8 --release --min-api 26 --lib "$PLATEFORME" --output build/dex $(find build/classes -name '*.class'); else dalvik-exchange --dex --min-sdk-version=26 --output=build/dex/classes.dex build/classes; fi
(cd build/dex && zip -q ../base.apk classes.dex)
zipalign -f 4 build/base.apk build/aligne.apk
if [ -n "${CLE:-}" ]; then apksigner sign --ks "$CLE" --ks-type PKCS12 --ks-pass env:CLE_MDP --key-pass env:CLE_MDP --out LightCOOK.apk build/aligne.apk; apksigner verify --print-certs LightCOOK.apk | head -3; else cp build/aligne.apk LightCOOK-unsigned.apk; echo "Unsigned APK"; fi
echo "LightCOOK $V ($CODE)"
