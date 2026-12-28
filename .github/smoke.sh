#!/usr/bin/env bash
# Runs inside the emulator step of android.yml: opens the app, turns on the nightly reminder,
# and checks that Android really scheduled it.
set -euo pipefail
APP=com.uzairdesign.markhorweather
mkdir -p smoke
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
alive() { adb shell pidof "$APP" > /dev/null || { adb logcat -d | grep -A 30 "FATAL EXCEPTION" || true; echo "::error::The app closed itself"; exit 1; }; }
# tap "text": finds a button by its text or label and taps the middle of it
tap() {
  for _ in 1 2 3 4 5; do
    adb shell rm -f /sdcard/ui.xml; adb shell uiautomator dump /sdcard/ui.xml > smoke/dump.txt 2>&1 || true
    xy=$(adb shell cat /sdcard/ui.xml 2>/dev/null | python3 -c '
import re, sys, xml.etree.ElementTree as E
try: root = E.fromstring(sys.stdin.read())
except Exception: sys.exit()
for n in root.iter("node"):
    if sys.argv[1].lower() in ((n.get("text") or "") + " " + (n.get("content-desc") or "")).lower():
        a, b, c, d = map(int, re.findall(r"-?\d+", n.get("bounds"))); print((a + c) // 2, (b + d) // 2); break
' "$1")
    if [ -n "$xy" ]; then adb shell input tap $xy; sleep 3; return; fi
    sleep 4
  done
  shot "missing"; adb shell cat /sdcard/ui.xml > smoke/ui.xml 2>/dev/null || true; adb logcat -d > smoke/log.txt; echo "::error::Could not find '$1' on screen"; exit 1
}

# The bare emulator image sometimes shows a system "not responding" box that covers the app.
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb shell pm grant "$APP" android.permission.POST_NOTIFICATIONS
adb logcat -c
adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1
sleep 25; alive
shot 1-first-run
tap "Lahore"; sleep 6
shot 2-home
tap "night streak"
tap "Remind me every night"
shot 3-reminder
tap "Turn on"; sleep 5
shot 4-climb
alive
n=$(adb shell dumpsys alarm | grep -c "$APP" || true)
echo "::notice::Reminder check: Android lists $n alarm lines for the app"
[ "$n" -gt 0 ] || { echo "::error::No reminder was scheduled"; exit 1; }
adb shell input keyevent KEYCODE_BACK; sleep 2
tap "Pack"; sleep 2
shot 5-pack
alive
adb shell input keyevent KEYCODE_BACK; sleep 2
# the Home screen widget, added the way a person would
tap "Change city"
tap "Add the widget"
shot 6-add-widget
tap "Add to home screen"; sleep 3
adb shell input keyevent KEYCODE_HOME; sleep 12
shot 7-widget
adb shell dumpsys appwidget > smoke/appwidget.txt
python3 - "$APP" <<'P' || { echo "::error::The widget is not on the Home screen"; exit 1; }
import sys
s = open('smoke/appwidget.txt').read()
sys.exit(0 if sys.argv[1] in s.split('Widgets:')[-1].split('Hosts:')[0] else 1)
P
echo "::notice::Widget check: it is on the Home screen"
adb logcat -d > smoke/log.txt
