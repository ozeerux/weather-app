// Saved settings and forecasts, shared by the app and the Home screen widget.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CITIES, type Lang } from './copy';
import type { Place } from './weather';
export type Prefs = { place: Place; lang: Lang; f: boolean };
export const PREFS = 'prefs.v1', GAME = 'game.v1';
export const FIRST: Prefs = { place: CITIES[0], lang: 'en', f: false };
export const cacheKey = (p: Place) => `forecast.v1.${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
export const save = (k: string, v: unknown) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});
export async function load<V>(k: string): Promise<V | null> { try { const v = await AsyncStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } }
