import type { Day, Mood } from './weather';
// sky top, sky bottom, far hills, mid ground, ground
type P = [string, string, string, string, string];
const DAY: Record<Mood, P> = {
  pleasant: ['#2583cc', '#a5dcf4', '#7fabc8', '#62a35f', '#417f45'],
  rain: ['#3c5e70', '#a3bcc4', '#6f929e', '#47766b', '#335a50'],
  heat: ['#d95a17', '#ffc975', '#e99a55', '#d17a3a', '#b05a26'],
  smog: ['#84683a', '#d2b984', '#ad986a', '#8b7650', '#695c42'],
  cold: ['#3f80b8', '#d3e8f6', '#a9c8de', '#d5e6f1', '#eef6fb'],
  storm: ['#373e5c', '#8287a8', '#626889', '#444a67', '#2f344d'],
};
const NIGHT: Record<Mood, P> = {
  pleasant: ['#131d47', '#4a5fa5', '#33457f', '#24496a', '#183449'],
  rain: ['#121f2e', '#35505f', '#2b4453', '#20393f', '#162b30'],
  heat: ['#35183a', '#a54a4d', '#743850', '#55293f', '#3d1d31'],
  smog: ['#29221f', '#6b5a49', '#564a40', '#443a34', '#2e2824'],
  cold: ['#101d40', '#52729f', '#4b6a96', '#7f9cc0', '#a3bbd6'],
  storm: ['#0e1024', '#353a60', '#272b4b', '#1c2039', '#121528'],
};
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const smooth = (x: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export function paletteAt(mood: Mood, day: Day, t: number) {
  const { sunrise: r, sunset: s } = day;
  const light = smooth(t, r - 0.9, r + 0.9) * (1 - smooth(t, s - 0.9, s + 0.9));
  const bump = (c: number) => Math.exp(-(((t - c) / 0.95) ** 2));
  const glow = Math.max(bump(r), bump(s)) * ({ rain: 0.35, storm: 0.3, smog: 0.6 } as Partial<Record<Mood, number>>)[mood]! || Math.max(bump(r), bump(s));
  const p = DAY[mood].map((c, i) => mix(NIGHT[mood][i], c, light)) as P;
  return {
    top: mix(p[0], '#7a3f78', glow * 0.55), bottom: mix(p[1], '#ff9468', glow * 0.75),
    far: mix(p[2], '#c0647a', glow * 0.4), mid: mix(p[3], '#7d4358', glow * 0.3), ground: mix(p[4], '#54304a', glow * 0.3),
    // The panel under the scene is the ground colour taken down until white text reads on it.
    panel: mix(p[4], '#0b111b', 0.82), light,
  };
}
export type Pal = ReturnType<typeof paletteAt>;
