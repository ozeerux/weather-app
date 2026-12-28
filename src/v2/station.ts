// The forecast is a computer estimate. Airports measure the real thing every half hour, so "Now" uses that when one is near.
import type { Forecast, Hour, Place, Station } from '../weather.ts';
const NEAR = 40, FRESH = 100 * 60e3; // km, and how old a reading may be
export function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371;
}
export function pickStation(list: any, p: Place, elevation: number | undefined, now: number): Station | null {
  if (!Array.isArray(list)) return null;
  const ok = list.filter(m => typeof m?.temp === 'number' && typeof m.obsTime === 'number' && now - m.obsTime * 1000 < FRESH && m.obsTime * 1000 - now < 15 * 60e3)
    .map(m => ({ m, d: km(p, m) })).filter(x => x.d <= NEAR && (elevation === undefined || typeof x.m.elev !== 'number' || Math.abs(x.m.elev - elevation) < 350));
  if (!ok.length) return null;
  const { m, d } = ok.sort((a, b) => Math.round(a.d - b.d) || b.m.obsTime - a.m.obsTime)[0], wx = String(m.wxString ?? ''), cover = String(m.cover ?? '');
  const lift = elevation !== undefined && typeof m.elev === 'number' ? (m.elev - elevation) * 0.0065 : 0; // it is cooler higher up
  return {
    at: m.obsTime * 1000, temp: m.temp + lift, dew: typeof m.dewp === 'number' ? m.dewp : null, wind: typeof m.wspd === 'number' ? m.wspd * 1.852 : null, km: d,
    wet: /TS/.test(wx) ? 'storm' : /SN|SG|PL/.test(wx) ? 'snow' : /RA|DZ/.test(wx) ? 'rain' : null,
    sky: /OVC|BKN/.test(cover) ? 'cloud' : /CLR|SKC|NSC|FEW|SCT|CAVOK/.test(cover) ? 'clear' : null,
  };
}
export async function fetchStation(p: Place, elevation: number | undefined): Promise<Station | null> {
  const a = 0.45, b = a / Math.max(0.3, Math.cos(p.lat * Math.PI / 180)), box = [p.lat - a, p.lon - b, p.lat + a, p.lon + b].map(x => x.toFixed(2)).join(',');
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000);
  try { const r = await fetch(`https://aviationweather.gov/api/data/metar?format=json&hours=2&bbox=${box}`, { signal: stop.signal }); return r.ok && r.status !== 204 ? pickStation(await r.json(), p, elevation, Date.now()) : null; }
  catch { return null; } finally { clearTimeout(t); }
}
/** Steadman's "feels like" from temperature, humidity and wind. */
export function feelsLike(t: number, hum: number, kmh: number) { const e = hum / 100 * 6.105 * Math.exp(17.27 * t / (237.7 + t)); return t + 0.33 * e - 0.7 * (kmh / 3.6) - 4; }
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The coming hours. The first is this very minute; what the station measured pulls the next hours along, less and less. */
export function tune(f: Forecast, all: Hour[], from: number, minute: number, now: number): Hour[] {
  const n = Math.min(all.length - 1, from + 1), a = all[from], b = all[n], k = minute / 60;
  const live: Hour = { ...a, temp: mix(a.temp, b.temp, k), feels: mix(a.feels, b.feels, k), humidity: mix(a.humidity, b.humidity, k), wind: mix(a.wind, b.wind, k), aqi: a.aqi === null || b.aqi === null ? a.aqi : mix(a.aqi, b.aqi, k) };
  const out = [live, ...all.slice(from + 1, from + 24)].map(h => ({ ...h })), s = f.station;
  if (!s || now - s.at > 3 * 36e5) return out;
  const back = from + k - (now - s.at) / 36e5, i = Math.floor(back), base = i >= 0 && i + 1 < all.length ? mix(all[i].temp, all[i + 1].temp, back - i) : live.temp;
  const off = Math.max(-9, Math.min(9, s.temp - base)), old = (now - s.at) / 36e5;
  out.forEach((h, j) => { const w = Math.exp(-(j ? j - k + old : old) / 5) * off; h.temp += w; h.feels += w; });
  const h = out[0];
  if (old < 1.7) {
    if (s.dew !== null) h.humidity = Math.max(3, Math.min(100, 100 * Math.exp(17.27 * s.dew / (237.7 + s.dew) - 17.27 * s.temp / (237.7 + s.temp))));
    if (s.wind !== null) h.wind = mix(h.wind, s.wind, 0.6);
    h.feels = feelsLike(h.temp, h.humidity, h.wind);
    // What is really falling, or not falling, at the station.
    if (s.wet) { h.code = s.wet === 'storm' ? 95 : s.wet === 'snow' ? 73 : 61; h.rain = Math.max(h.rain, 0.5); h.prob = Math.max(h.prob, 90); }
    else if (s.sky && s.km < 25) { h.rain = 0; h.code = s.sky === 'cloud' ? 3 : 0; }
  }
  return out;
}
