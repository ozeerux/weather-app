import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayMood, gameDay, isHit, liveStreak, NEW_GAME, pack, ringTimes, settle, START, TOP, addDays, tickle, SPOTS, type Game } from '../src/game.ts';
import { newer } from '../src/update.ts';
import type { Day, Hour } from '../src/weather.ts';

test('same runtime swaps the design, a new runtime needs an APK', () => {
  const u = { build: 9, version: '1.0.9', runtime: 'aa', apk: 'https://github.com/a/b.apk', notes: { en: ['x'] } };
  assert.equal(newer(u, 8, 'aa')?.kind, 'design'); assert.equal(newer(u, 8, 'bb')?.kind, 'apk'); assert.deepEqual(newer(u, 8, 'aa')?.notes.ur, []);
  assert.equal(newer(u, 9, 'aa'), null); assert.equal(newer({ ...u, apk: 'https://evil.example/b.apk' }, 8, 'aa'), null); assert.equal(newer(null, 1, 'aa'), null);
});
const h = (o: Partial<Hour> = {}): Hour => ({ temp: 22, feels: 22, humidity: 40, prob: 0, rain: 0, code: 0, wind: 5, gust: 10, uv: 3, aqi: 60, ...o });
const day = (date: string, f: (i: number) => Partial<Hour>): Day => ({ date, max: 1, min: 0, code: 0, sunrise: 7, sunset: 17, hours: Array.from({ length: 24 }, (_, i) => h(f(i))) });
const wet = { code: 61, rain: 1, prob: 80 };
const run = (g: Game, from: string, n: number) => { for (let i = 0; i < n; i++) g = pack(g, addDays(from, i), 'rain').game; return g; };

test('after midnight still counts for tonight', () => {
  assert.equal(gameDay(new Date(2026, 11, 28, 0, 30)), '2026-12-27');
  assert.equal(gameDay(new Date(2026, 11, 28, 4, 0)), '2026-12-28');
});
test('streak grows nightly, and packing twice pays once', () => {
  const a = pack(NEW_GAME, '2026-12-27', 'rain'); assert.equal(a.game.streak, 1); assert.equal(a.game.height, START + 110);
  const b = pack(a.game, '2026-12-27', 'cold'); assert.equal(b.gain, 0); assert.equal(b.game.open?.pick, 'cold'); assert.equal(b.game.streak, 1);
  assert.equal(pack(b.game, '2026-12-28', 'cold').game.streak, 2);
});
test('a missed night restarts the streak but keeps the height', () => {
  const g = run(NEW_GAME, '2026-12-01', 3); assert.equal(liveStreak(g, '2026-12-04'), 3); assert.equal(liveStreak(g, '2026-12-05'), 0);
  const n = pack(g, '2026-12-05', 'rain').game; assert.equal(n.streak, 1); assert.equal(n.best, 3); assert.ok(n.height > g.height);
});
test('seven nights earn a spare chai, which covers one miss', () => {
  const g = run(NEW_GAME, '2026-12-01', 7); assert.equal(g.spare, 1); assert.equal(liveStreak(g, '2026-12-09'), 7);
  const r = pack(g, '2026-12-09', 'rain'); assert.equal(r.game.streak, 8); assert.equal(r.game.spare, 0); assert.equal(r.spareUsed, 1);
});
test('five ticklish spots pay once a day', () => {
  let g = NEW_GAME as Game, gain = 0;
  for (const s of [...SPOTS, ...SPOTS]) { const r = tickle(g, '2026-12-28', s); g = r.game; gain += r.gain; }
  assert.equal(gain, 50); assert.equal(g.height, START + 50); assert.equal(tickle(g, '2026-12-29', 'nose').found, 1);
});
test('he stops at the top of K2', () => { assert.equal(run(NEW_GAME, '2026-01-01', 90).height, TOP); });
test('the bag is checked once, on its day', () => {
  const g = pack(NEW_GAME, '2026-12-27', 'rain').game, d = day('2026-12-28', i => (i >= 10 && i < 13 ? wet : {}));
  assert.equal(dayMood(d), 'rain'); assert.ok(isHit(d, 'pleasant')); assert.ok(!isHit(d, 'heat'));
  assert.equal(settle(g, '2026-12-27', d).result, null);
  const r = settle(g, '2026-12-28', d); assert.equal(r.result?.hit, true); assert.equal(r.game.height, g.height + 80);
  assert.equal(settle(r.game, '2026-12-28', d).result, null);
  assert.equal(settle(g, '2026-12-30', day('2026-12-30', () => ({}))).game.open, null);
});
test('reminders ring nightly at the chosen time and skip a packed night', () => {
  const g = { ...NEW_GAME, remind: { h: 23, m: 0 } }, now = new Date(2026, 11, 27, 20, 0);
  const a = ringTimes(g, now); assert.equal(a.length, 30); assert.equal(a[0].at.getHours(), 23); assert.equal(a[0].at.getDate(), 27); assert.equal(a[0].target, '2026-12-28');
  assert.equal(ringTimes({ ...g, last: '2026-12-27' }, now)[0].at.getDate(), 28);
  assert.equal(ringTimes(g, new Date(2026, 11, 27, 23, 30))[0].at.getDate(), 28);
});
