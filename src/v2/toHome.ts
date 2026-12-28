// Turns the forecast into what the v2 home screen draws: the next 24 hours, starting now.
import { isFog, isSnow, isThunder, isWet, nowAt, type Forecast, type Hour } from '../weather.ts';
export type Kind = 'clear' | 'cloud' | 'rain' | 'snow' | 'heat' | 'smog' | 'storm';
export function kindOf(h: Hour): Kind {
  if (isThunder(h) || h.gust >= 62) return 'storm';
  if (isSnow(h)) return 'snow';
  if (isWet(h)) return 'rain';
  if ((h.aqi ?? 0) > 200) return 'smog';
  if (h.feels >= 38) return 'heat';
  return h.code >= 3 || isFog(h) ? 'cloud' : 'clear';
}
export function toHome(f: Forecast, city: string, ms: number) {
  const { day, t } = nowAt(f, ms);
  if (day < 0) return null;
  const all = f.days.flatMap(d => d.hours), from = day * 24 + Math.floor(t);
  const hours = all.slice(from, from + 24).map((h, i) => ({
    h: (from + i) % 24, t: Math.round(h.temp) || 0, feels: Math.round(h.feels) || 0, rain: Math.round(h.prob), wind: Math.round(h.wind), aqi: h.aqi === null ? null : Math.round(h.aqi), kind: kindOf(h),
  }));
  return hours.length === 24 ? { city, hours, at: 0, rise: Math.floor(f.days[day].sunrise), set: Math.floor(f.days[day].sunset) } : null;
}
