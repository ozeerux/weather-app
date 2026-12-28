#!/usr/bin/env bash
# Runs on a virtual Android phone: opens the app, waits for real weather, touches him, drags the comb.
set -uo pipefail
APP=com.uzairdesign.markhorweather.v2; mkdir -p smoke
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
alive() { adb shell pidof "$APP" > /dev/null || { adb logcat -d > smoke/log.txt; { grep -A 22 -E "FATAL EXCEPTION|Fatal signal|beginning of crash" smoke/log.txt; grep -E "ReactNativeJS| E AndroidRuntime|lowmemorykiller|ActivityManager.*markhorweather" smoke/log.txt; } | cut -c1-260 | head -60 > smoke/why.txt
  echo "::error::The app closed itself ($1)%0A$(sed ':a;N;$!ba;s/%/%25/g;s/\n/%0A/g' smoke/why.txt)"; exit 1; }; }
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
adb logcat -c; adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1
sleep 45; alive open; shot 1-open
S=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); W=${S%x*}; H=${S#*x}
adb shell input tap $((W/2)) $((H*56/100)); sleep 6; alive nose; shot 2-nose
adb shell input swipe $((W*10/100)) $((H*80/100)) $((W*60/100)) $((H*80/100)) 900; sleep 8; alive comb; shot 3-comb
adb shell input tap $((W*91/100)) $((H*9/100)); sleep 5; alive panel; shot 4-panel
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml > smoke/ui.xml
xy=$(python3 -c '
import re
s=open("smoke/ui.xml").read();m=re.search(r"text=\"2\. Real sky\"[^>]*bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]",s)
print((int(m[1])+int(m[3]))//2,(int(m[2])+int(m[4]))//2) if m else None')
[ -n "$xy" ] && adb shell input tap $xy; sleep 3; adb shell input tap $((W/2)) $((H*45/100)); sleep 8; alive sky; shot 5-sky
adb shell input keyevent KEYCODE_HOME; sleep 3; adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1; sleep 10; alive back; shot 6-back
adb logcat -d > smoke/log.txt; grep -iE "ReactNativeJS|chromium.*(error|uncaught)" smoke/log.txt | tail -20; exit 0
