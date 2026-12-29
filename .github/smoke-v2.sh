APP=com.uzairdesign.markhorweather.v2; mkdir -p smoke; adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
sleep 45; adb logcat -G 8M; adb logcat -c
for i in 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17; do adb shell am force-stop $APP; sleep 2; adb shell monkey -p $APP -c android.intent.category.LAUNCHER 1; sleep 17; adb exec-out screencap -p > smoke/$i.png; done
adb logcat -d | grep -E "BADAL|tile_mana|chromium" > smoke/log.txt; exit 0
