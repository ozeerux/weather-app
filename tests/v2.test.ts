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
  assert.equal(r.hours.length, 24); assert.equal(r.hours[0].h, 22); assert.equal(r.hours[0].t, 23); // 22:30 is halfway to 23
  assert.ok(Object.is(r.hours[2].t, 0)); assert.equal(r.hours[2].h, 0); assert.equal(r.rise, 7);
  assert.equal(toHome(f, 'x', Date.parse('2027-01-09T00:00:00Z')), null);
});
import { dayKind } from '../src/v2/toHome.ts';
import fs from 'node:fs';
import vm from 'node:vm';
const L: any = vm.runInNewContext(fs.readFileSync(new URL('../v2/logic.js', import.meta.url), 'utf8') + ';({outlook,brushed,streakNow,brushDay,clock})', { Date });
test('a day is named after its worst weather', () => {
  const d = (f: (i: number) => Partial<Hour>) => ({ date: '2026-12-28', max: 1, min: 0, code: 0, sunrise: 7, sunset: 17, hours: Array.from({ length: 24 }, (_, i) => ({ ...H, ...f(i) })) });
  assert.equal(dayKind(d(i => i === 12 || i === 13 ? { code: 61, rain: 1, prob: 90 } : {})), 'rain');
  assert.equal(dayKind(d(i => i === 12 ? { code: 95 } : { code: 3 })), 'cloud');
  assert.equal(dayKind(d(i => i < 5 ? { code: 73 } : {})), 'clear'); // snow while everyone sleeps
});
test('rain in plain words', () => {
  const h = (s: string) => [...s].map((c, i) => ({ h: (9 + i) % 24, kind: c === 'r' ? 'rain' : c === 's' ? 'snow' : 'clear' }));
  assert.deepEqual(['....', 'rr..', '..rr.', 'ssss', '...r'].map(x => L.outlook(h(x))), ['No rain in the next 24 hours.', 'Rain until 11 am.', 'Rain from 11 am to 1 pm.', 'Snow all day and night.', 'Rain from noon.']);
});
test('care streak grows daily, survives past midnight, and resets', () => {
  let b = L.brushed(null, '2026-12-28'); b = L.brushed(b, '2026-12-28'); assert.equal(b.streak, 1);
  b = L.brushed(b, '2026-12-29'); assert.equal(b.streak, 2); assert.equal(L.streakNow(b, '2026-12-30'), 2); assert.equal(L.streakNow(b, '2026-12-31'), 0);
  assert.equal(L.brushed(b, '2027-01-02').streak, 1); assert.equal(L.brushed(b, '2027-01-02').best, 2);
  assert.equal(L.brushDay(new Date(2026, 11, 29, 1, 30)), '2026-12-28');
});
