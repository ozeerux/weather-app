import test from 'node:test';
import assert from 'node:assert/strict';
import { kindOf, toHome } from '../src/v2/toHome.ts';
import type { Hour } from '../src/weather.ts';
const H: Hour = { temp: 20.4, feels: 20, humidity: 40, prob: 0, rain: 0, code: 0, wind: 5, gust: 9, uv: 1, aqi: 80 };
test('each hour gets the right look', () => {
  const k = (x: Partial<Hour>) => kindOf({ ...H, ...x });
  assert.deepEqual([k({}), k({ code: 3 }), k({ code: 61, rain: 1, prob: 80 }), k({ code: 73 }), k({ feels: 41 }), k({ aqi: 260 }), k({ code: 95 }), k({ aqi: null })], ['clear', 'cloud', 'rain', 'snow', 'heat', 'smog', 'storm', 'clear']);
});
test('home gets 24 hours from now, across midnight', () => {
  const day = (date: string) => ({ date, max: 1, min: 0, code: 0, sunrise: 7.2, sunset: 17.1, hours: Array.from({ length: 24 }, (_, i) => ({ ...H, temp: i === 0 ? -0.3 : i })) });
  const f = { days: [day('2026-12-28'), day('2026-12-29')], offset: 18000, fetchedAt: 0 };
  const r = toHome(f, 'Peshawar', Date.parse('2026-12-28T17:30:00Z'))!; // 22:30 in Peshawar
  assert.equal(r.hours.length, 24); assert.equal(r.hours[0].h, 22); assert.equal(r.hours[0].t, 22);
  assert.ok(Object.is(r.hours[2].t, 0)); assert.equal(r.hours[2].h, 0); assert.equal(r.rise, 7);
  assert.equal(toHome(f, 'x', Date.parse('2027-01-09T00:00:00Z')), null);
});
