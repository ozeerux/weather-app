# Markhor Weather

A weather app where a markhor kid lives through your day. Drag his face along the timeline and the sky, the forecast and his outfit change with the hour. When it rains, freezes or gets smoggy the glass fogs up, and you wipe it to find him. English and Urdu.

Every night you pack his bag for tomorrow. Packing keeps your streak and moves him up a mountain, from Peshawar to K2. If the bag suits the next day's weather, he climbs further. A daily reminder rings at the time you choose.

## Get the APK

On your Android phone, open [the latest release](https://github.com/ozeerux/weather-app/releases/latest) and tap `markhor-weather.apk`.

## Updating the app on phones

Install the APK once. After that:

1. Change the design or code, and write what changed in `release/whats-new.json` (English and Urdu).
2. Push to `main`.
3. Open the app. It shows **A new version is here**. Tap **Update now** and it swaps the design in and restarts.

GitHub can take about five minutes to serve a new file. If an update crashes on start, the app goes back to the version before it.

A new APK is needed only when `package-lock.json`, `app.json`, `scripts/patch-updates.mjs` or the icons change. GitHub notices this by itself, builds and tests the APK, and the pop-up offers that instead.

The APK is signed with a shared debug key: fine for testing, not for the Play Store. Play Store builds must leave out `EXPO_PUBLIC_UPDATES`.

## Run it on your computer

```bash
npm install
npx expo start      # press w for the browser
npm test            # weather and game rules
npm run typecheck
```

## Where things are

| File | What it holds |
| --- | --- |
| `App.tsx` | The main screen |
| `assets/kid/`, `src/kidImages.ts` | The markhor and his six looks |
| `src/game.ts` | Streak, spare chai, climbing and reminder rules |
| `src/Climb.tsx` | The packing screen and the mountain |
| `src/Widget.tsx`, `src/widgetTask.tsx` | The Home screen widget and when it refreshes |
| `src/remind.ts` | The nightly notification |
| `src/Kid.tsx` | How he moves: eyes, blinking, arms, legs, idle habits and reactions to touch |
| `assets/rig/`, `src/rig.ts` | His movable parts and joints, cut from the six pictures |
| `src/Scene.tsx`, `src/palette.ts` | Sky, hills, rain, and colours by hour |
| `src/Glass.tsx` | The fog you wipe |
| `src/Timeline.tsx` | The draggable day |
| `src/copy.ts` | Every joke and label, English and Urdu |
| `src/weather.ts` | Forecast data and which numbers cause which mood |

## Weather data

Forecast, air quality and city search come from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Its free API is for **non-commercial use only**. Before adding ads, purchases or subscriptions, move to a paid Open-Meteo plan or another provider.
