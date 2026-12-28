#!/usr/bin/env bash
set -uo pipefail
APP=com.uzairdesign.markhorweather; mkdir -p smoke
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell monkey -p $APP -c android.intent.category.LAUNCHER 1; sleep 25
adb shell input keyevent KEYCODE_BACK; sleep 5; shot 1-home; sleep 2; shot 2-home
S=$(adb shell wm size | grep -oE "[0-9]+x[0-9]+" | tail -1); W=${S%x*}; H=${S#*x}
adb shell input tap $((W/2)) $((H*50/100)); sleep 1; shot 3-belly; sleep 2
adb shell input swipe $((W/6)) $((H*78/100)) $((W*3/4)) $((H*78/100)) 2500 & sleep 1.2; shot 4-walk; wait; sleep 1; shot 5-after
adb shell dumpsys gfxinfo $APP | grep -E "Total frames|Janky|percentile" > smoke/gfx.txt
adb shell dumpsys meminfo $APP | grep -E "TOTAL|Graphics|Native Heap" > smoke/mem.txt
adb shell input tap $((W/12)) $((H*8/100)); sleep 3; shot 6-climb; adb shell input keyevent KEYCODE_BACK; sleep 2
adb shell input tap $((W/7)) $((H*93/100)); sleep 3; shot 7-pack
adb logcat -d > smoke/log.txt; adb shell pidof $APP || { grep -A 30 "FATAL EXCEPTION" smoke/log.txt; exit 1; }
