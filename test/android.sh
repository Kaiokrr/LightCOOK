#!/bin/bash
# Installs the APK, shares a recipe screenshot with the app, and checks that the recipe is read.
set -x; mkdir -p out; P=io.github.kaiokrr.lightcook
photo() { adb exec-out screencap -p > "out/$1.png"; }
screen() { adb shell uiautomator dump /sdcard/e.xml >/dev/null 2>&1; adb shell cat /sdcard/e.xml; }
tap() { XY=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"$1" | head -1 | sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p'); [ -n "$XY" ] && set -- $XY && adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
wait_read() { OK=0; for i in $(seq 1 $1); do sleep 4; screen > out/3-read.xml; if grep -qi "poulet" out/3-read.xml; then OK=1; break; fi; done; }
adb root; sleep 3; adb wait-for-device
adb shell settings put global hide_error_dialogs 1 # the emulator launcher sometimes hangs over the app
adb install -r LightCOOK.apk; adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 15; photo 1-home; screen > out/1-home.xml
adb push test/recipe.png /sdcard/Pictures/recipe.png
adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null; sleep 4
adb shell content query --uri content://media/external/images/media --projection _id:_display_name > out/media.txt
ID=$(sed -n 's/.*_id=\([0-9]*\), _display_name=recipe.png.*/\1/p' out/media.txt | head -1)
# text shared from another app
adb shell "am start -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'Test crepes
Ingredients
- 250 g flour
- 4 eggs
- 500 ml milk' -n $P/.MainActivity"
SHARED=0; for i in $(seq 1 15); do sleep 3; screen > out/2-shared-text.xml; grep -q "250 g flour" out/2-shared-text.xml && { SHARED=1; break; }; done; echo "shared text seen after $i tries"; photo 2-shared-text
adb shell input keyevent BACK; sleep 2; screen > out/2a.xml; grep -q "Savoury" out/2a.xml && { tap "Add a recipe"; sleep 3; }
# image chosen in the gallery (a script cannot grant access to a photo through Share)
tap "Choose an image"; sleep 5; photo 2b-chooser; tap "Media"; sleep 6; photo 2c-gallery; screen > out/2c-gallery.xml
tap "Photo taken"; sleep 2; tap "Add"; sleep 3; photo 2d-picked; wait_read 30
adb logcat -d -s LightCOOK:V chromium:V > out/image-log.txt
photo 3-read
tap "Save"; sleep 3; photo 4-saved; screen > out/4-saved.xml
adb shell am force-stop $P; sleep 1; adb shell am start -W -n $P/.MainActivity; sleep 6; photo 5-after-restart; screen > out/5-after-restart.xml
KEPT=0; for i in 1 2 3 4 5; do screen > out/5-after-restart.xml; grep -q "Savoury 1 recipe" out/5-after-restart.xml && { KEPT=1; break; }; sleep 3; done # the app starts empty
tap "Settings"; sleep 3; photo 6-settings
adb shell dumpsys package com.google.android.webview | grep -m1 versionName > out/webview.txt
adb logcat -d | grep -iE "lightcook|AndroidRuntime: |chromium|cr_|SecurityException" | grep -vE "nativeloader|uiautomator|D AndroidRuntime|I AndroidRuntime" | tail -150 > out/log.txt
echo "shared=$SHARED read=$OK kept=$KEPT after ${i} checks, image id=$ID" | tee out/result.txt
# Only a crash of LightCOOK fails the test. Others (launcher, test tools) are printed for information.
adb logcat -d -b crash > out/crash.txt; cat out/crash.txt
if grep -q "Process: $P" out/crash.txt; then echo "LightCOOK crashed"; exit 1; fi
[ "$OK" = 1 ] && [ "$KEPT" = 1 ]
