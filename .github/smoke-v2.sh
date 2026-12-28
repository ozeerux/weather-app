#!/usr/bin/env bash
# Runs on a virtual Android phone: opens the app, waits for real weather, touches him, drags the comb.
set -uo pipefail
APP=com.uzairdesign.markhorweather.v2; mkdir -p smoke
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
alive() { adb shell pidof "$APP" > /dev/null || { adb logcat -d > smoke/log.txt; { grep -A 22 -E "FATAL EXCEPTION|Fatal signal|beginning of crash" smoke/log.txt; grep -E "ReactNativeJS| E AndroidRuntime|lowmemorykiller|ActivityManager.*markhorweather" smoke/log.txt; } | cut -c1-260 | head -60 > smoke/why.txt
  echo "::error::The app closed itself ($1)%0A$(sed ':a;N;$!ba;s/%/%25/g;s/\n/%0A/g' smoke/why.txt)"; exit 1; }; }
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
sleep 45 # let the fresh phone finish starting up
adb logcat -c; adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1
sleep 45; alive open; adb logcat -d | grep -q "ANR in $APP" && echo '::warning::It froze while opening'; shot 1-open
tap() { # tap a button by its text
  for _ in 1 2 3 4 5 6; do
    adb shell rm -f /sdcard/ui.xml; adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1; adb shell cat /sdcard/ui.xml > smoke/ui.xml 2>/dev/null
    xy=$(python3 - "$1" <<'P'
import re,sys,xml.etree.ElementTree as E
try: r=E.parse('smoke/ui.xml').getroot()
except Exception: sys.exit()
for n in r.iter('node'):
    if sys.argv[1].lower() in ((n.get('text') or '')+' '+(n.get('content-desc') or '')).lower():
        a,b,c,d=map(int,re.findall(r'-?\d+',n.get('bounds')))
        if c>a and d>b: print((a+c)//2,(b+d)//2); break
P
)
    if [ -n "$xy" ]; then adb shell input tap $xy; sleep 4; return 0; fi; sleep 4
  done; shot missing; echo "::warning::Could not find '$1'"; miss=1; return 1; }
miss=0; S=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); W=${S%x*}; H=${S#*x}
adb shell input swipe $((W*10/100)) $((H*77/100)) $((W*60/100)) $((H*77/100)) 900; sleep 4; alive comb; shot 2-comb
for i in 1 2 3 4 5 6; do adb shell input swipe $((W*28/100)) $((H*31/100)) $((W*72/100)) $((H*33/100)) 700; adb shell input swipe $((W*72/100)) $((H*33/100)) $((W*28/100)) $((H*31/100)) 700; done; shot 2b-asleep; alive petting; sleep 6
tap "Today"; shot 3-today; adb shell input keyevent KEYCODE_BACK; sleep 3; alive back
tap "7 days"; shot 4-week; adb shell input keyevent KEYCODE_BACK; sleep 3
tap "Care"; for i in $(seq 1 14); do adb shell input swipe $((W*15/100)) $((H*(35+i)/100)) $((W*85/100)) $((H*(35+i)/100)) 250; done; sleep 4; shot 5-care; alive care; adb shell input keyevent KEYCODE_BACK; sleep 3
tap "Settings"; tap "Real sky"; shot 6-settings
tap "Add the widget"; sleep 2; shot 7-pin; tap "Add to home screen"; sleep 3; alive widget
adb shell input keyevent KEYCODE_HOME; sleep 10; shot 8-widget; sleep 1; shot 8b-widget; sleep 1; shot 8c-widget
python3 - <<'P' || { echo "::warning::The widget does not move"; miss=1; }
import sys,zlib,struct
def rows(f): # raw pixels of a png, enough to compare the top third
    d=open(f,'rb').read();i=8;z=b'';w=0
    while i<len(d):
        n,t=struct.unpack('>I4s',d[i:i+8]);c=d[i+8:i+8+n];i+=12+n
        if t==b'IHDR':w=struct.unpack('>I',c[:4])[0]
        if t==b'IDAT':z+=c
    r=zlib.decompress(z);return r[w*4*150:len(r)//3]
a,b,c=(rows(f'smoke/{n}-widget.png') for n in('8','8b','8c'))
print('::notice::Widget pictures differ:',a!=b,b!=c);sys.exit(0 if a!=b or b!=c else 1)
P
echo "::notice::Airport reading near Peshawar: $(curl -s -m 15 'https://aviationweather.gov/api/data/metar?format=json&hours=2&bbox=33.56,71.04,34.46,72.12' | python3 -c 'import json,sys;print([(m["icaoId"],m["temp"],m["reportTime"]) for m in json.load(sys.stdin)][:3])' 2>&1 | tail -1)"
adb shell dumpsys appwidget | sed -n '/^Widgets:/,/^Hosts:/p' | grep -q "$APP" && echo "::notice::Widget check: it is on the Home screen" || { echo "::warning::Widget not found"; miss=1; }
adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1; sleep 6; adb shell input keyevent KEYCODE_BACK; sleep 8; shot 9-sky; alive again
adb logcat -d > smoke/log.txt; E=$(grep -E "ReactNativeJS.*(rror|xception)|chromium.*Uncaught" smoke/log.txt | cut -c1-300 | head -8); [ -n "$E" ] && echo "::warning::$E"
pip install -q pillow --break-system-packages 2>/dev/null || pip install -q pillow
python3 - <<'P' || { echo "::error::Badal is not visible on the screen"; miss=1; }
import sys
from PIL import Image,ImageStat,ImageFilter
bad=[]
for n in('1-open','2-comb','2b-asleep','5-care','9-sky'): # fur has a lot of fine detail; an empty background has none
    i=Image.open(f'smoke/{n}.png').convert('L');w,h=i.size;b=i.crop((int(w*.25),int(h*.38),int(w*.75),int(h*.58)));e=ImageStat.Stat(b.filter(ImageFilter.FIND_EDGES)).mean[0]
    print(f'::notice::{n}: detail {e:.1f}');bad+=[n]*(e<6)
sys.exit(1 if bad else 0)
P
[ $miss = 0 ] || { echo "::error::Something was missing on screen"; exit 1; }
exit 0
