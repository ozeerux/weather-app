import { CITIES } from '../copy';
import { load, save } from '../store';
import type { Place } from '../weather';
/** `page` belongs to the home page (v2/home.js); the app only reads the few things it needs from it. */
export type Page = { look?: 'face' | 'sky'; f?: boolean; mute?: boolean; remind?: string | null; brush?: { last: string } | null };
export type Prefs = { place: Place; page: Page };
const KEY = 'v2.prefs.1';
export const readPrefs = async (): Promise<Prefs> => { const p = await load<Prefs>(KEY); return p?.place?.name ? { place: p.place, page: p.page ?? {} } : { place: CITIES[0], page: {} }; };
export const writePrefs = (p: Prefs) => save(KEY, p);
