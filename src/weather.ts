// Forecast fetching and the rules that turn numbers into a mood. No React here, so it is easy to test.
export type Mood = 'pleasant' | 'rain' | 'heat' | 'smog' | 'cold' | 'storm';
export type Place = { name: string; ur?: string; lat: number; lon: number; region?: string };
export type Hour = {
  temp: number; feels: number; humidity: number; prob: number; rain: number;
  code: number; wind: number; gust: number; uv: number; aqi: number | null;
};
export type Day = { date: string; max: number; min: number; code: number; sunrise: number; sunset: number; hours: Hour[] };
/** A real reading from the nearest airport weather station. */
export type Station = { at: number; temp: number; dew: number | null; wind: number | null; sky: 'clear' | 'cloud' | null; wet: 'rain' | 'snow' | 'storm' | null; km: number };
export type Forecast = { days: Day[]; offset: number; fetchedAt: number; elevation?: number; station?: Station | null };

const clock = (iso: string) => { const [h, m] = iso.slice(11, 16).split(':').map(Number); return h + m / 60; };

export function parseForecast(f: any, air: any, now: number): Forecast {
  const aqiAt = new Map<string, number>();
  air?.hourly?.time?.forEach((t: string, i: number) => {
    const v = air.hourly.us_aqi?.[i];
    if (v != null) aqiAt.set(t, v);
  });
  const h = f.hourly;
  const all: Hour[] = h.time.map((t: string, i: number) => ({
    temp: h.temperature_2m[i], feels: h.apparent_temperature[i], humidity: h.relative_humidity_2m[i],
    prob: h.precipitation_probability[i] ?? 0, rain: h.precipitation[i] ?? 0, code: h.weather_code[i] ?? 0,
    wind: h.wind_speed_10m[i], gust: h.wind_gusts_10m[i] ?? 0, uv: h.uv_index[i] ?? 0, aqi: aqiAt.get(t) ?? null,
  }));
  const days: Day[] = f.daily.time.map((date: string, d: number) => ({
    date, max: f.daily.temperature_2m_max[d], min: f.daily.temperature_2m_min[d], code: f.daily.weather_code[d] ?? 0,
    sunrise: clock(f.daily.sunrise[d]), sunset: clock(f.daily.sunset[d]), hours: all.slice(d * 24, d * 24 + 24),
  })).filter((d: Day) => d.hours.length === 24 && d.hours.every(x => x.temp != null));
  if (!days.length) throw new Error('Empty forecast');
  return { days, offset: f.utc_offset_seconds, fetchedAt: now, elevation: f.elevation };
}

async function getJson(url: string) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(url, { signal: stop.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}

export async function fetchForecast(p: Place): Promise<Forecast> {
  const at = `latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&timezone=auto`;
  const [f, air] = await Promise.all([
    getJson(`https://api.open-meteo.com/v1/forecast?${at}&forecast_days=7`
      + '&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,uv_index'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset'),
    // Air quality is a bonus: the forecast still shows if it fails.
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${at}&forecast_days=5&hourly=us_aqi`).catch(() => null),
  ]);
  return parseForecast(f, air, Date.now());
}

export async function searchPlaces(q: string): Promise<Place[]> {
  const r = await getJson(`https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&name=${encodeURIComponent(q)}`);
  return (r.results ?? []).map((x: any) => ({ name: x.name, lat: x.latitude, lon: x.longitude, region: [x.admin1, x.country].filter(Boolean).join(', ') }));
}

/** Which day and hour it is at the place right now. */
export function nowAt(f: Forecast, ms: number) {
  const d = new Date(ms + f.offset * 1000);
  const day = f.days.findIndex(x => x.date === d.toISOString().slice(0, 10));
  return { day, t: Math.min(23, d.getUTCHours() + d.getUTCMinutes() / 60) };
}

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export function tempAt(day: Day, t: number) {
  const i = Math.floor(t), n = Math.min(23, i + 1);
  return lerp(day.hours[i].temp, day.hours[n].temp, t - i);
}
export const hourAt = (day: Day, t: number) => day.hours[Math.min(23, Math.floor(t))];
export const isNight = (day: Day, t: number) => t < day.sunrise || t > day.sunset;

export const isSnow = (h: Hour) => (h.code >= 71 && h.code <= 77) || h.code === 85 || h.code === 86;
export const isThunder = (h: Hour) => h.code >= 95;
export const isFog = (h: Hour) => h.code === 45 || h.code === 48;
export const isWet = (h: Hour) => h.rain >= 0.1 && h.prob >= 35 && h.code >= 51;

export function moodOf(h: Hour): Mood {
  if (isThunder(h) || h.gust >= 62) return 'storm';
  if (isSnow(h)) return 'cold';
  if (isWet(h)) return 'rain';
  if ((h.aqi ?? 0) > 200) return 'smog';
  if (h.feels >= 38) return 'heat';
  if (h.feels <= 7) return 'cold';
  return 'pleasant';
}

export type Outlook = { kind: 'until' | 'at'; snow: boolean; hour: number } | { kind: 'wetAll' | 'dry'; snow: boolean };
export function outlook(day: Day, t: number): Outlook {
  const from = Math.floor(t), wet = (h: Hour) => isWet(h) || isSnow(h) || isThunder(h);
  const now = wet(day.hours[from]);
  for (let i = from + 1; i < 24; i++) {
    if (wet(day.hours[i]) !== now) return now ? { kind: 'until', hour: i, snow: isSnow(day.hours[from]) } : { kind: 'at', hour: i, snow: isSnow(day.hours[i]) };
  }
  return { kind: now ? 'wetAll' : 'dry', snow: isSnow(day.hours[from]) };
}
