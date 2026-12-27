# Markhor Weather

A weather app where a markhor kid lives through your day. Drag his face along the timeline and the sky, the forecast and his outfit change with the hour. When it rains, freezes or gets smoggy the glass fogs up, and you wipe it to find him. English and Urdu.

Every night you pack his bag for tomorrow. Packing keeps your streak and moves him up a mountain, from Peshawar to K2. If the bag suits the next day's weather, he climbs further. A daily reminder rings at the time you choose.

## Get the APK

1. Open the **Actions** tab and pick the newest green **Android APK** run.
2. Under **Artifacts**, download `markhor-weather-apk` and unzip it.
3. Open `markhor-weather.apk` on an Android phone and allow installing from that source.

Every push to `main` builds a new one. This APK is signed with a shared debug key: fine for testing, not for the Play Store.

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
| `src/remind.ts` | The nightly notification |
| `src/Kid.tsx` | How he moves and jumps |
| `src/Scene.tsx`, `src/palette.ts` | Sky, hills, rain, and colours by hour |
| `src/Glass.tsx` | The fog you wipe |
| `src/Timeline.tsx` | The draggable day |
| `src/copy.ts` | Every joke and label, English and Urdu |
| `src/weather.ts` | Forecast data and which numbers cause which mood |

## Weather data

Forecast, air quality and city search come from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Its free API is for **non-commercial use only**. Before adding ads, purchases or subscriptions, move to a paid Open-Meteo plan or another provider.
