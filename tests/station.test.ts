import test from 'node:test';
import assert from 'node:assert/strict';
import { feelsLike, pickStation, tune } from '../src/v2/station.ts';
import { toHome } from '../src/v2/toHome.ts';
import type { Hour } from '../src/weather.ts';
const P = { name: 'Peshawar', lat: 34.008, lon: 71.579 }, now = Date.parse('2026-12-28T13:13:00Z'); // 6:13 pm there
const M = { temp: 11, dewp: 3, wspd: 4, obsTime: Date.parse('2026-12-28T13:00:00Z') / 1000, lat: 33.996, lon: 71.515, elev: 356, cover: 'FEW', wxString: 'HZ' };
const H: Hour = { temp: 9, feels: 7, humidity: 50, prob: 0, rain: 0, code: 0, wind: 1, gust: 4, uv: 0, aqi: 169 };
test('takes the nearest fresh airport reading', () => {
  const s = pickStation([{ ...M, temp: 30, lat: 33.6, lon: 73.1 }, M, { ...M, temp: 14, obsTime: M.obsTime - 1800 }], P, 340, now)!;
  assert.ok(Math.abs(s.temp - 11.1) < 0.05); assert.equal(s.sky, 'clear'); assert.equal(s.wet, null); assert.ok(s.km < 7);
  assert.equal(pickStation([{ ...M, obsTime: M.obsTime - 3 * 3600 }], P, 340, now), null); // too old
  assert.equal(pickStation([{ ...M, elev: 1500 }], P, 340, now), null); // up a mountain
  assert.equal(pickStation(undefined, P, 340, now), null); assert.equal(pickStation([], P, 340, now), null);
  assert.equal(pickStation([{ ...M, wxString: '-TSRA' }], P, 340, now)!.wet, 'storm');
});
const day = (date: string, f: (i: number) => Partial<Hour> = () => ({})) => ({ date, max: 16, min: 3, code: 0, sunrise: 7.28, sunset: 17.2, hours: Array.from({ length: 24 }, (_, i) => ({ ...H, ...f(i) })) });
test('the measured temperature is Now, and fades out of later hours', () => {
  const f: any = { days: [day('2026-12-28'), day('2026-12-29')], offset: 18000, fetchedAt: now, elevation: 340, station: pickStation([M], P, 340, now) };
  const r = toHome(f, 'Peshawar', now)!;
  assert.equal(r.hours[0].t, 11); assert.equal(r.hours[0].h, 18); assert.equal(r.hours[1].t, 11); assert.equal(r.hours[20].t, 9); assert.equal(r.measured, true); assert.ok(Math.abs(r.clock - 18.217) < 0.01);
  assert.equal(r.hours[0].night, true); assert.equal(r.hours[13].h, 7); assert.equal(r.hours[13].night, false);
  assert.equal(toHome({ ...f, station: null }, 'Peshawar', now)!.hours[0].t, 9);
});
test('between two hours the temperature is in between', () => {
  const f: any = { days: [day('2026-12-28', i => ({ temp: i })), day('2026-12-29')], offset: 18000, fetchedAt: now };
  assert.equal(toHome(f, 'x', Date.parse('2026-12-28T13:45:00Z'))!.hours[0].t, 19); // 18:45 is nearer to 19
});
test('forecast rain that is not falling at the airport is not shown as rain now', () => {
  const all = Array.from({ length: 48 }, () => ({ ...H, code: 61, rain: 1, prob: 80 })), f: any = { station: pickStation([M], P, 340, now) };
  const r = tune(f, all, 18, 13, now); assert.equal(r[0].code, 0); assert.equal(r[1].code, 61);
});
test('feels like is sensible', () => { assert.ok(Math.abs(feelsLike(11, 50, 7) - 7.8) < 1.6); assert.ok(feelsLike(38, 40, 5) > 40); });
