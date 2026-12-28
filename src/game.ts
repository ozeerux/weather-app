// The nightly game: pack his bag for tomorrow, keep the streak, climb to K2. No React here, so it is easy to test.
import type { Day, Mood } from './weather.ts';
import { moodOf } from './weather.ts';

export type Game = {
  streak: number; best: number; spare: number; height: number;
  last: string | null;                             // the last game day he was packed for
  open: { target: string; pick: Mood } | null;     // a packed bag whose day has not been checked yet
  days: string[];                                  // recent packed days, for the week dots
  remind: { h: number; m: number } | null;
  play?: { day: string; found: Spot[] };           // ticklish spots found today
};
export type Spot = 'horns' | 'ears' | 'nose' | 'belly' | 'feet';
export const SPOTS: Spot[] = ['horns', 'ears', 'nose', 'belly', 'feet'], PLAY = 50;
export const START = 331; // Peshawar, in metres
export const NEW_GAME: Game = { streak: 0, best: 0, spare: 0, height: START, last: null, open: null, days: [], remind: null };
export const TOP = 8611, HIT = 80, MAX_SPARE = 2;
export const PEAKS: { m: number; en: string; ur: string }[] = [
  { m: START, en: 'Peshawar', ur: 'پشاور' }, { m: 1070, en: 'Khyber Pass', ur: 'درہ خیبر' }, { m: 1604, en: 'Margalla Hills', ur: 'مارگلہ' },
  { m: 3487, en: 'Takht-e-Sulaiman', ur: 'تخت سلیمان' }, { m: 5290, en: 'Malika Parbat', ur: 'ملکہ پربت' }, { m: 7708, en: 'Tirich Mir', ur: 'ترچ میر' },
  { m: 8126, en: 'Nanga Parbat', ur: 'نانگا پربت' }, { m: TOP, en: 'K2', ur: 'کے ٹو' },
];

const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (key: string, n: number) => new Date(Date.parse(key + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const between = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
/** A game day runs from 4 am to 4 am, so packing at half past midnight still counts for tonight. */
export function gameDay(now: Date) { const d = new Date(now); d.setHours(d.getHours() - 4); return dateKey(d); }

/** The streak as it stands today. Spare chais cover missed nights. */
export function liveStreak(g: Game, today: string) {
  if (!g.last) return 0;
  return between(g.last, today) - 1 <= g.spare ? g.streak : 0;
}
export const packGain = (streak: number) => 100 + Math.min(streak, 10) * 10;

export function pack(g: Game, today: string, pick: Mood): { game: Game; gain: number; spareWon: boolean; spareUsed: number } {
  const target = addDays(today, 1);
  // Changing your mind on the same night is free, but earns nothing extra.
  if (g.last && between(g.last, today) <= 0) return { game: { ...g, open: { target: addDays(g.last, 1), pick } }, gain: 0, spareWon: false, spareUsed: 0 };
  const alive = liveStreak(g, today) > 0, spareUsed = alive ? Math.max(0, between(g.last!, today) - 1) : 0;
  const streak = alive ? g.streak + 1 : 1, spareWon = streak % 7 === 0 && g.spare - spareUsed < MAX_SPARE;
  const height = Math.min(TOP, g.height + packGain(streak));
  return {
    gain: height - g.height, spareWon, spareUsed,
    game: { ...g, streak, best: Math.max(g.best, streak), spare: g.spare - spareUsed + (spareWon ? 1 : 0), height, last: today, open: { target, pick }, days: [...g.days, today].slice(-14) },
  };
}

const ORDER: Mood[] = ['storm', 'rain', 'heat', 'smog', 'cold'];
/** What a day needs: the most serious mood that lasts at least two waking hours. */
export function dayMood(d: Day): Mood {
  const n = count(d);
  return ORDER.find(m => (n[m] ?? 0) >= 2) ?? 'pleasant';
}
function count(d: Day) {
  const n: Partial<Record<Mood, number>> = {};
  d.hours.slice(7, 22).forEach(h => { const m = moodOf(h); n[m] = (n[m] ?? 0) + 1; });
  return n;
}
/** Right if it matches the main weather, or if that weather filled a good part of the day. */
export const isHit = (d: Day, pick: Mood) => dayMood(d) === pick || (count(d)[pick] ?? 0) >= 4;

export type Result = { hit: boolean; pick: Mood; real: Mood; gain: number };
/** Checks the bag once its day has come. */
export function settle(g: Game, today: string, day: Day | undefined): { game: Game; result: Result | null } {
  if (!g.open || between(g.open.target, today) < 0) return { game: g, result: null };
  if (g.open.target !== today || !day || day.date !== today) return { game: between(g.open.target, today) > 0 ? { ...g, open: null } : g, result: null };
  const hit = isHit(day, g.open.pick), height = Math.min(TOP, g.height + (hit ? HIT : 0));
  return { game: { ...g, open: null, height }, result: { hit, pick: g.open.pick, real: dayMood(day), gain: height - g.height } };
}
/** He has five ticklish spots. Finding all of them in one day lifts him a little. */
export function tickle(g: Game, today: string, spot: Spot): { game: Game; found: number; gain: number } {
  const found = g.play?.day === today ? g.play.found : [];
  if (found.includes(spot)) return { game: g, found: found.length, gain: 0 };
  const all = [...found, spot], height = all.length === SPOTS.length ? Math.min(TOP, g.height + PLAY) : g.height;
  return { game: { ...g, play: { day: today, found: all }, height }, found: all.length, gain: height - g.height };
}
export const nextPeak = (h: number) => PEAKS.find(p => p.m > h) ?? null;

/** When the nightly reminder should ring: the next 30 nights, leaving out a night that is already packed. */
export function ringTimes(g: Game, now: Date) {
  if (!g.remind) return [];
  const out: { at: Date; target: string }[] = [];
  for (let i = 0; i <= 30; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, g.remind.h, g.remind.m), day = gameDay(at);
    if (at.getTime() <= now.getTime() || (g.last && between(g.last, day) <= 0)) continue;
    out.push({ at, target: addDays(day, 1) });
  }
  return out.slice(0, 30);
}
