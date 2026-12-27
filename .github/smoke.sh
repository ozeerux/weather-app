#!/usr/bin/env bash
# Runs inside the emulator step of android.yml.
set -euo pipefail
APP=com.uzairdesign.markhorweather
mkdir -p smoke
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > smoke/1-first-run.png
adb shell input keyevent KEYCODE_BACK   # closes the city sheet
sleep 6
adb exec-out screencap -p > smoke/2-home.png
adb logcat -d > smoke/log.txt
adb shell pidof "$APP" || { grep -A 30 "FATAL EXCEPTION" smoke/log.txt || true; echo "The app closed itself"; exit 1; }
