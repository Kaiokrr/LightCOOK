#!/bin/bash
# Opens the install page in Chrome on the virtual phone and checks that the APK really arrives and installs.
P=io.github.kaiokrr.lightcook
screen() { adb shell uiautomator dump /sdcard/e.xml >/dev/null 2>&1; adb shell cat /sdcard/e.xml; }
words() { screen | grep -oE '(text|content-desc)="[^"]+"' | cut -c1-150 | sort -u | tr '\n' ' '; echo; }
tap() { XY=$(screen | tr '>' '\n' | grep -E "(text|content-desc)=\"($1)\"" | head -1 | sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p'); [ -n "$XY" ] && set -- $XY && adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
adb root; sleep 3; adb wait-for-device; adb shell settings put global hide_error_dialogs 1
adb shell dumpsys package com.android.chrome | grep -m1 versionName
adb shell am set-debug-app --persistent com.android.chrome
adb shell "echo '_ --disable-fre --no-default-browser-check --no-first-run' > /data/local/tmp/chrome-command-line"
adb shell pm grant com.android.chrome android.permission.POST_NOTIFICATIONS
try() { # $1 = name, $2 = address
  echo "=== $1: $2"; adb shell "rm -f /sdcard/Download/*"; adb shell am force-stop com.android.chrome; sleep 1
  adb shell am start -a android.intent.action.VIEW -d "$2" com.android.chrome >/dev/null; sleep 12; echo "screen: $(words)"
  for i in 1 2 3 4 5 6; do tap "OK|Download anyway|Download again|Download|Keep|Allow|Continue" && echo "tapped"; sleep 6; adb shell ls -l /sdcard/Download/ | grep -q "LightCOOK.*apk$" && break; done
  sleep 10; echo "screen: $(words)"; adb shell ls -l /sdcard/Download/; SIZE=$(adb shell "stat -c %s /sdcard/Download/LightCOOK*.apk" 2>/dev/null | head -1 | tr -d '\r'); echo "$1 size=${SIZE:-0}"
}
try "install page" "https://kaiokrr.github.io/LightCOOK/installer"
adb shell "cp /sdcard/Download/LightCOOK*.apk /data/local/tmp/a.apk && pm install -r /data/local/tmp/a.apk"; adb shell dumpsys package $P | grep -m1 versionName || { echo "NOT INSTALLED"; exit 1; }
adb shell pm clear com.android.chrome; try "release link" "https://github.com/Kaiokrr/LightCOOK/releases/latest/download/LightCOOK.apk"
