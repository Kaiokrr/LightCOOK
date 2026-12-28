#!/bin/bash
# Installs the APK of an older release, saves a recipe, then accepts the update that the app offers, and checks the version and the recipe.
P=io.github.kaiokrr.lightcook; mkdir -p out
screen() { adb shell uiautomator dump /sdcard/e.xml >/dev/null 2>&1; adb shell cat /sdcard/e.xml; }
tap() { XY=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"($1)" | head -1 | sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p'); [ -n "$XY" ] && set -- $XY && adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
words() { screen | grep -oE '(text|content-desc)="[^"]+"' | cut -d'"' -f2 | cut -c1-60 | tr '\n' '|'; echo; }
waitfor() { for i in $(seq 1 40); do screen | grep -qE "$1" && { echo "seen: $1"; return 0; }; sleep 3; done; echo "NOT seen: $1"; return 1; }
ver() { adb shell dumpsys package $P | grep -m1 versionName | tr -d ' \r'; }
adb shell settings put global hide_error_dialogs 1; adb install -r old.apk; echo "before: $(ver)"
# the app looks for an update once, when it opens: wait for the network of the virtual phone first
for i in $(seq 1 40); do adb shell ping -c1 -W2 raw.githubusercontent.com 2>/dev/null | grep -q "bytes from" && { echo "network ready after $i"; break; }; sleep 2; done; adb shell dumpsys connectivity | grep -m1 -o "VALIDATED" || echo "network not validated"
adb shell am start -W -n $P/.MainActivity >/dev/null; waitfor "is available" || { echo "screen: $(words)"; tap "Settings"; sleep 3; echo "settings: $(words)"; adb shell input keyevent BACK; }; tap "Later"; sleep 2
adb shell "am start -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'Test crepes
Ingredients
- 250 g flour
- 4 eggs
- 500 ml milk' -n $P/.MainActivity" >/dev/null; waitfor "250 g flour"; tap "Save"; sleep 5; echo "saved: $(words)"; adb shell run-as $P ls 2>/dev/null; adb root >/dev/null; sleep 3; adb wait-for-device; D=/data/data/$P/files/recettes.json; echo "file before: $(adb shell "wc -c < $D; grep -c 'Test crepes' $D" | tr '\n' ' ')"
adb shell input keyevent BACK; sleep 2; tap "Settings"; sleep 3; tap "Install, "; waitfor "Allow from this source"; tap "Allow from this source"; sleep 2; adb shell input keyevent BACK
waitfor 'text="Update"'; tap "Update"; waitfor "App installed"; echo "file after install: $(adb shell "wc -c < $D; grep -c 'Test crepes' $D" | tr '\n' ' ')"; tap "Open"; waitfor "Savoury"; echo "after: $(ver)"; echo "home: $(words)"
tap "All\""; sleep 4; echo "all: $(words)"; echo "file after opening: $(adb shell "wc -c < $D; grep -c 'Test crepes' $D" | tr '\n' ' ')"; screen | grep -q "Test crepes" && echo "recipe kept" || { echo "recipe LOST"; exit 1; }
adb logcat -d -b crash | grep "Process: $P" && exit 1; [ "$(ver)" = "versionName=$NEW" ]
