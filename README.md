# Markhor Weather

A weather app where a markhor kid lives through your day. Drag his face along the timeline and the sky, the forecast and his outfit change with the hour. When it rains, freezes or gets smoggy the glass fogs up, and you wipe it to find him. English and Urdu.

## Get the APK

1. Open the **Actions** tab and pick the newest green **Android APK** run.
2. Under **Artifacts**, download `markhor-weather-apk` and unzip it.
3. Open `markhor-weather.apk` on an Android phone and allow installing from that source.

Every push to `main` builds a new one. This APK is signed with a shared debug key: fine for testing, not for the Play Store.

## Run it on your computer

```bash
npm install
npx expo start      # press w for the browser
npm test            # weather rules
npm run typecheck
```

## Where things are

| File | What it holds |
| --- | --- |
| `App.tsx` | The main screen |
| `src/art.ts` | The markhor and his six looks |
| `src/Kid.tsx` | How he moves, blinks and jumps |
| `src/Scene.tsx`, `src/palette.ts` | Sky, hills, rain, and colours by hour |
| `src/Glass.tsx` | The fog you wipe |
| `src/Timeline.tsx` | The draggable day |
| `src/copy.ts` | Every joke and label, English and Urdu |
| `src/weather.ts` | Forecast data and which numbers cause which mood |

## Weather data

Forecast, air quality and city search come from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Its free API is for **non-commercial use only**. Before adding ads, purchases or subscriptions, move to a paid Open-Meteo plan or another provider.
