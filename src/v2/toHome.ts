// Turns the forecast into what v2 draws: the next 24 hours from now, and seven days.
import { tune } from './station.ts';
import { isFog, isSnow, isThunder, isWet, nowAt, type Day, type Forecast, type Hour } from '../weather.ts';
export type Kind = 'clear' | 'cloud' | 'rain' | 'snow' | 'heat' | 'smog' | 'storm';
export function kindOf(h: Hour): Kind {
  if (isThunder(h) || h.gust >= 62) return 'storm';
  if (isSnow(h)) return 'snow';
  if (isWet(h)) return 'rain';
  if ((h.aqi ?? 0) > 200) return 'smog';
  if (h.feels >= 38) return 'heat';
  return h.code >= 3 || isFog(h) ? 'cloud' : 'clear';
}
/** A day is named after the most serious weather that lasts two waking hours, else after its usual sky. */
export function dayKind(d: Day): Kind {
  const n: Partial<Record<Kind, number>> = {};
  for (const h of d.hours.slice(7, 22)) { const k = kindOf(h); n[k] = (n[k] ?? 0) + 1; }
  return (['storm', 'snow', 'rain', 'heat', 'smog'] as const).find(k => (n[k] ?? 0) >= 2) ?? ((n.cloud ?? 0) > (n.clear ?? 0) ? 'cloud' : 'clear');
}
const int = (x: number) => Math.round(x) || 0; // never "-0"
const NAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function toHome(f: Forecast, city: string, ms: number) {
  const { day, t } = nowAt(f, ms);
  if (day < 0) return null;
  const all = f.days.flatMap(d => d.hours), from = day * 24 + Math.floor(t);
  const { sunrise, sunset } = f.days[day], next = f.days[day + 1] ?? f.days[day], minute = new Date(ms + f.offset * 1000).getUTCMinutes();
  const hours = tune(f, all, from, minute, ms).map((h, i) => {
    const abs = i ? Math.floor(t) + i : Math.floor(t) + minute / 60, late = abs >= 24, c = abs % 24, d = late ? next : f.days[day];
    return { h: (from + i) % 24, t: int(h.temp), feels: int(h.feels), rain: int(h.prob), wind: int(h.wind), hum: int(h.humidity), uv: int(h.uv), aqi: h.aqi === null ? null : int(h.aqi), kind: kindOf(h), night: c < d.sunrise - 0.4 || c > d.sunset + 0.4 };
  });
  const days = f.days.slice(day, day + 7).map((d, i) => {
    const wake = d.hours.slice(7, 22), top = (g: (h: Hour) => number) => int(Math.max(...wake.map(g))), air = wake.flatMap(h => h.aqi ?? []);
    return { d: i ? NAME[new Date(d.date + 'T12:00:00Z').getUTCDay()] : 'Today', kind: dayKind(d), hi: int(d.max), lo: int(d.min), rain: top(h => h.prob), wind: top(h => h.wind), uv: top(h => h.uv), aqi: air.length ? int(Math.max(...air)) : null };
  });
  return hours.length === 24 && days.length > 1 ? { city, hours, days: days.map((d, i) => i ? d : { ...d, hi: Math.max(d.hi, hours[0].t), lo: Math.min(d.lo, hours[0].t) }), at: 0, stamp: Math.floor((ms + f.offset * 1000) / 36e5), clock: Math.floor(t) + minute / 60, measured: !!f.station && ms - f.station.at < 100 * 60e3, rise: Math.floor(sunrise), set: Math.floor(sunset), riseAt: sunrise, setAt: sunset } : null;
}
