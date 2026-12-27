import type { Lang } from './copy';
/** Filled in by the GitHub build. Without them (a Play Store or local build) the app never offers its own updates. */
export const BASE = process.env.EXPO_PUBLIC_UPDATES ?? '', BUILD = Number(process.env.EXPO_PUBLIC_BUILD ?? 0);
export type Update = { kind: 'design' | 'apk'; build: number; version: string; apk: string; notes: Record<Lang, string[]> };

/** Reads latest.json. Same runtime: only the design changed, so it can be swapped inside the app. Otherwise a new APK is needed. */
export function newer(raw: any, build: number, runtime: string | null): Update | null {
  const ok = raw && Number.isInteger(raw.build) && raw.build > build && typeof raw.apk === 'string' && raw.apk.startsWith('https://github.com/');
  const list = (x: any) => Array.isArray(x) ? x.filter(n => typeof n === 'string').slice(0, 5) : [];
  return ok ? { kind: raw.runtime === runtime ? 'design' : 'apk', build: raw.build, version: String(raw.version), apk: raw.apk, notes: { en: list(raw.notes?.en), ur: list(raw.notes?.ur) } } : null;
}
