import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moodOf, outlook, parseForecast, nowAt, tempAt, type Hour, type Day } from '../src/weather.ts';

const h = (o: Partial<Hour> = {}): Hour => ({ temp: 22, feels: 22, humidity: 40, prob: 0, rain: 0, code: 0, wind: 5, gust: 10, uv: 3, aqi: 60, ...o });
const wet = { code: 61, rain: 1, prob: 80 };
const day = (f: (i: number) => Partial<Hour>): Day => ({ date: '2026-12-28', max: 1, min: 0, code: 0, sunrise: 7, sunset: 17, hours: Array.from({ length: 24 }, (_, i) => h(f(i))) });

test('moods', () => {
  assert.equal(moodOf(h()), 'pleasant');
  assert.equal(moodOf(h(wet)), 'rain');
  assert.equal(moodOf(h({ ...wet, prob: 10 })), 'pleasant');
  assert.equal(moodOf(h({ feels: 44 })), 'heat');
  assert.equal(moodOf(h({ feels: 2 })), 'cold');
  assert.equal(moodOf(h({ aqi: 320 })), 'smog');
  assert.equal(moodOf(h({ aqi: 320, ...wet })), 'rain');
  assert.equal(moodOf(h({ aqi: null })), 'pleasant');
  assert.equal(moodOf(h({ code: 95 })), 'storm');
});
test('outlook', () => {
  const d = day(i => (i >= 10 && i < 16 ? wet : {}));
  assert.deepEqual(outlook(d, 8.5), { kind: 'at', hour: 10, snow: false });
  assert.deepEqual(outlook(d, 12), { kind: 'until', hour: 16, snow: false });
  assert.equal(outlook(d, 17).kind, 'dry');
  assert.equal(outlook(day(() => wet), 3).kind, 'wetAll');
});
test('place time uses the place offset, not the phone', () => {
  const f = { days: [day(() => ({}))], offset: 5 * 3600, fetchedAt: 0 };
  assert.deepEqual(nowAt(f, Date.parse('2026-12-27T20:30:00Z')), { day: 0, t: 1.5 });
  assert.equal(nowAt(f, Date.parse('2026-12-27T10:00:00Z')).day, -1);
  assert.equal(tempAt(f.days[0], 23), 22);
});
test('missing air quality still gives a forecast', () => {
  const n = Array(24).fill(1), time = Array.from({ length: 24 }, (_, i) => `2026-12-28T${String(i).padStart(2, '0')}:00`);
  const raw = { utc_offset_seconds: 0, hourly: { time, temperature_2m: n, apparent_temperature: n, relative_humidity_2m: n, precipitation_probability: n, precipitation: n, weather_code: n, wind_speed_10m: n, wind_gusts_10m: n, uv_index: n },
    daily: { time: ['2026-12-28'], temperature_2m_max: [1], temperature_2m_min: [0], weather_code: [0], sunrise: ['2026-12-28T07:15'], sunset: ['2026-12-28T17:00'] } };
  const f = parseForecast(raw, null, 5);
  assert.equal(f.days[0].sunrise, 7.25); assert.equal(f.days[0].hours[3].aqi, null);
});
