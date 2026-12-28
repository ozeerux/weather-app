#!/usr/bin/env bash
# Opens the app in Apple's iPhone Simulator and takes pictures of each weather.
set -euo pipefail
APP=com.uzairdesign.markhorweather.v2; mkdir -p ios-shots
UD=$(xcrun simctl list devices available -j | python3 -c '
import json,sys
d=[x for v in json.load(sys.stdin)["devices"].values() for x in v if x["name"].startswith("iPhone")]
p=[x for x in d if "Pro" in x["name"] and "Max" not in x["name"]] or d
print(p[-1]["udid"]); print(p[-1]["name"],file=sys.stderr)')
xcrun simctl boot "$UD" || true; xcrun simctl bootstatus "$UD" -b
xcrun simctl status_bar "$UD" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4
xcrun simctl install "$UD" "$1"
xcrun simctl launch "$UD" $APP; sleep 40; xcrun simctl io "$UD" screenshot ios-shots/0-live.png
for d in face:clear face:rain face:smog:care sky:clear sky:snow sky:clear:week; do
  xcrun simctl terminate "$UD" $APP || true; xcrun simctl launch "$UD" $APP -demo "$d"; sleep 22
  xcrun simctl io "$UD" screenshot "ios-shots/${d//:/-}.png"
done
