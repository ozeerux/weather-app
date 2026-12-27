import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { NotoNastaliqUrdu_600SemiBold } from '@expo-google-fonts/noto-nastaliq-urdu/600SemiBold';
import { CITIES, Lang, lineFor, outlookText, sky, UI, weekday } from './src/copy';
import { Glass } from './src/Glass';
import { Kid } from './src/Kid';
import { mix, paletteAt } from './src/palette';
import { native, Scene, Weather } from './src/Scene';
import { Details, Places, Sheet, T } from './src/Sheets';
import { Timeline } from './src/Timeline';
import { deg, font, urdu } from './src/ui';
import { fetchForecast, Forecast, hourAt, isFog, isNight, isSnow, isThunder, moodOf, nowAt, outlook, Place, tempAt } from './src/weather';

SplashScreen.preventAutoHideAsync().catch(() => {});
type Prefs = { place: Place; lang: Lang; f: boolean };
const PREFS = 'prefs.v1', STALE = 30 * 60e3;
const cacheKey = (p: Place) => `forecast.v1.${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
const save = (k: string, v: unknown) => { AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {}); };
async function load<V>(k: string): Promise<V | null> { try { const v = await AsyncStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } }

export default function App() {
  const [fonts, fontError] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold, Figtree_500Medium, Figtree_700Bold, NotoNastaliqUrdu_600SemiBold });
  const [prefs, setPrefs] = useState<Prefs | null>(null), [first, setFirst] = useState(false);
  useEffect(() => { load<Prefs>(PREFS).then(p => { setFirst(!p); setPrefs(p ?? { place: CITIES[0], lang: 'en', f: false }); }); }, []);
  const ready = (fonts || fontError) && prefs;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;
  return <SafeAreaProvider><StatusBar style="light" /><Home prefs={prefs} first={first} setPrefs={p => { setPrefs(p); save(PREFS, p); }} /></SafeAreaProvider>;
}

function Home({ prefs, first, setPrefs }: { prefs: Prefs; first: boolean; setPrefs: (p: Prefs) => void }) {
  const { place, lang, f } = prefs, { width: W, height: H } = useWindowDimensions(), inset = useSafeAreaInsets();
  const [data, setData] = useState<Forecast | null>(null), [state, setState] = useState<'loading' | 'ok' | 'stale' | 'fail'>('loading');
  const [clock, setClock] = useState(Date.now());
  const [sel, setSel] = useState<{ day: number; t: number } | null>(null); // null means "now"
  const [line, setLine] = useState(0), [poke, setPoke] = useState(0), [wiped, setWiped] = useState(false);
  const [sheet, setSheet] = useState<'places' | 'details' | null>(first ? 'places' : null), [still, setStill] = useState(false);
  const lean = useRef(new Animated.Value(0)).current, flash = useRef(new Animated.Value(0)).current, lastHour = useRef(-1), run = useRef(0);

  const refresh = useCallback(async (p: Place, fresh: boolean) => {
    const id = ++run.current;
    if (fresh) {
      setState('loading'); setData(null);
      const old = await load<Forecast>(cacheKey(p));
      if (id !== run.current) return;
      if (old && nowAt(old, Date.now()).day >= 0) { setData(old); if (Date.now() - old.fetchedAt < STALE) { setState('ok'); return; } }
    }
    try {
      const n = await fetchForecast(p);
      if (id !== run.current) return;
      setData(n); setState('ok'); save(cacheKey(p), n);
    } catch { if (id === run.current) setState('fail'); }
  }, []);
  useEffect(() => { setSel(null); setLine(0); refresh(place, true); }, [place.lat, place.lon, refresh]);
  const fetched = data?.fetchedAt ?? 0;
  useEffect(() => {
    const check = () => { setClock(Date.now()); if (Date.now() - fetched > STALE) refresh(place, false); };
    const timer = setInterval(() => setClock(Date.now()), 60e3);
    const sub = AppState.addEventListener('change', a => { if (a === 'active') check(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [place, fetched, refresh]);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setStill); const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill); return () => sub.remove(); }, []);

  const now = data ? nowAt(data, clock) : null;
  const at = data && now ? sel ?? { day: Math.max(0, now.day), t: now.t } : null;
  const day = data && at ? data.days[at.day] : null, t = at?.t ?? 12;
  const hour = day ? hourAt(day, t) : null, mood = hour ? moodOf(hour) : 'pleasant';
  const step = Math.round(t * 4) / 4; // the sky redraws every 15 minutes of dragging, not every pixel
  const pal = useMemo(() => day ? paletteAt(mood, day, step) : null, [day, mood, step]);

  useEffect(() => {
    if (mood !== 'storm' || still) return;
    const l = Animated.loop(Animated.sequence([Animated.delay(5200), Animated.timing(flash, { toValue: 0.45, duration: 90, useNativeDriver: native }), Animated.timing(flash, { toValue: 0, duration: 700, useNativeDriver: native })]));
    l.start(); return () => { l.stop(); flash.setValue(0); };
  }, [mood, still, flash]);

  const current = useRef(at); current.current = at;
  const drag = useCallback((nt: number, vx: number) => {
    const c = current.current; if (!c) return;
    setSel({ day: c.day, t: nt });
    Animated.spring(lean, { toValue: Math.max(-1, Math.min(1, vx * 0.9)), friction: 6, useNativeDriver: native }).start();
    if (Math.floor(nt) !== lastHour.current) { lastHour.current = Math.floor(nt); Haptics.selectionAsync().catch(() => {}); }
  }, [lean]);
  const dragEnd = useCallback(() => { Animated.spring(lean, { toValue: 0, friction: 3.5, useNativeDriver: native }).start(); }, [lean]);
  const tap = useCallback(() => { setLine(n => n + 1); setPoke(n => n + 1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }, []);
  const onWiped = useCallback(() => { setWiped(true); setPoke(n => n + 1); }, []);

  const locate = async () => {
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return false;
      const pos = await Location.getLastKnownPositionAsync({ maxAge: 3600e3 })
        ?? await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), new Promise<null>(r => setTimeout(() => r(null), 15000))]);
      if (!pos) return false;
      const { latitude: lat, longitude: lon } = pos.coords;
      const a = (await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon }).catch(() => []))[0];
      choose({ name: a?.city || a?.district || a?.subregion || UI.myPlace.en, ur: a ? undefined : UI.myPlace.ur, lat, lon });
      return true;
    } catch { return false; }
  };
  const choose = (p: Place) => { setPrefs({ ...prefs, place: p }); setSheet(null); };

  const places = <Sheet open={sheet === 'places'} onClose={() => { setSheet(null); setPrefs(prefs); }}>
    <Places lang={lang} f={f} place={place} onPlace={choose} onLocate={locate} onLang={l => setPrefs({ ...prefs, lang: l })} onUnit={u => setPrefs({ ...prefs, f: u })} /></Sheet>;
  const cityName = (lang === 'ur' && place.ur) || place.name, cityLang: Lang = lang === 'ur' && place.ur ? 'ur' : 'en';

  if (!data || !day || !hour || !pal || !at) return (
    <View style={[st.fill, st.center, { backgroundColor: '#2583cc', gap: 18, padding: 28 }]}>
      <Kid mood={state === 'fail' ? 'storm' : 'pleasant'} size={Math.min(330, H * 0.4)} poke={0} lean={lean} still={still} />
      <T lang={lang} size={19} bold color="#fff" style={{ textAlign: 'center' }}>{state === 'fail' ? UI.fail[lang] : UI.loading[lang]}</T>
      {state === 'fail' && <Pressable style={st.white} accessibilityRole="button" onPress={() => refresh(place, true)}><T lang={lang} bold>{UI.retry[lang]}</T></Pressable>}
      {state === 'fail' && <Pressable style={{ padding: 12 }} accessibilityRole="button" onPress={() => setSheet('places')}><T lang={cityLang} bold color="#fff">{cityName}</T></Pressable>}
      {places}
    </View>);

  // Everything is one screen: panel at the bottom, he stands on top of it, the number fills what is left.
  const small = H < 700, panel = (small ? 268 : 304) + Math.max(inset.bottom, 10), feet = H - panel;
  const head = inset.top + 10, numTop = head + (lang === 'ur' ? 88 : 72), room = feet - numTop;
  const num = Math.min(W * 0.5, 220, room * 0.52), kid = Math.min(W * 0.98, 400, room * 0.8);
  const isNow = !sel, night = isNight(day, t), snowing = isSnow(hour);
  const fog = mood === 'rain' || mood === 'smog' || mood === 'cold' || isFog(hour);
  const next = outlook(day, t), nextText = outlookText(next, lang);
  // "Rain until 5 pm" already says it is raining, so the condition is only added when it is news.
  const headline = next.kind === 'at' || next.kind === 'dry' || isThunder(hour) ? sky(hour, lang) + (lang === 'ur' ? '، ' : '. ') + nextText : nextText;
  const label = deg(tempAt(day, t), f), today = Math.max(0, now!.day);
  return (
    <View style={[st.fill, { backgroundColor: pal.panel }]}>
      <View style={{ height: feet + 24, overflow: 'hidden' }}>
        <Scene mood={mood} day={day} t={step} pal={pal} snowing={snowing} cloudy={hour.code >= 3} w={W} h={feet + 24} ground={feet + 6} />
        <Text allowFontScaling={false} numberOfLines={1} style={[st.temp, { top: numTop - num * 0.2, fontSize: num, lineHeight: num * 1.3, paddingLeft: num * 0.2 }]}>{label}</Text>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#e9ecff', opacity: flash }]} />
        <View pointerEvents="none" style={{ position: 'absolute', top: feet - kid + 6, left: 0, right: 0, alignItems: 'center' }}><Kid mood={mood} size={kid} poke={poke} lean={lean} still={still} /></View>
        <Weather kind={mood === 'rain' || mood === 'storm' ? mood : snowing ? 'snow' : null} w={W} h={feet + 24} still={still} />
        <Glass on={fog} w={W} h={feet + 24} tint={mix(pal.bottom, pal.light > 0.5 ? '#ffffff' : pal.far, 0.35)} hole={{ y: numTop + num * 0.42, r: num * 0.55 }} onTap={tap} onWiped={onWiped} />
        {fog && !wiped && <View pointerEvents="none" style={[st.hint, { top: feet - kid * 0.3 }]}><T lang={lang} bold color="#fff">{UI.wipe[lang]}</T></View>}
      </View>

      <View style={[st.head, { top: head }]} pointerEvents="box-none">
        <Pressable onPress={() => setSheet('places')} accessibilityRole="button" accessibilityLabel={`${cityName}. Change city`} style={st.city}>
          <T lang={cityLang} size={21} color="#fff" bold style={cityLang === 'en' && { fontFamily: font.head }}>{cityName}</T><View style={st.caret} />
        </Pressable>
        <T lang={lang} size={16} color="#fff" bold style={{ textAlign: 'center' }}>{headline}</T>
      </View>

      <View style={{ flex: 1, marginTop: -44, paddingBottom: Math.max(inset.bottom, 10), justifyContent: 'space-between' }}>
        <Pressable onPress={tap} style={st.bubble} accessibilityLiveRegion="polite">
          <View style={st.tail} />
          <Text style={[{ color: '#17222e', textAlign: 'center' }, lang === 'ur' ? urdu(14) : { fontFamily: font.strong, fontSize: 16.5, lineHeight: 22 }]}>{lineFor(mood, hour, night, line, lang)}</Text>
        </Pressable>
        <View style={{ marginTop: small ? 4 : 12 }}><Timeline day={day} t={t} mood={mood} w={W} lang={lang} isNow={isNow} onDrag={drag} onEnd={dragEnd} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          <Pressable style={[st.day, st.act]} accessibilityRole="button" onPress={() => setSheet('details')}><T lang={lang} size={15} bold color="#17222e">{UI.details[lang]}</T></Pressable>
          {!isNow && <Pressable style={[st.day, st.act, { backgroundColor: '#f2b632' }]} accessibilityRole="button" onPress={() => { setSel(null); setLine(0); }}><T lang={lang} size={15} bold>{UI.now[lang]}</T></Pressable>}
          {data.days.map((d, i) => i < today ? null : (
            <Pressable key={d.date} accessibilityRole="button" accessibilityState={{ selected: i === at.day }} onPress={() => { setLine(0); i === today ? setSel(null) : setSel({ day: i, t: 13 }); }} style={[st.day, i === at.day && { backgroundColor: '#ffffff33' }]}>
              <T lang={lang} size={14} color="#fff">{i === today ? UI.today[lang] : weekday(d.date, lang)}</T>
              <Text style={{ color: '#fff', fontFamily: font.head, fontSize: 19, lineHeight: 25 }}>{deg(d.max, f)}</Text>
              <Text style={{ color: '#ffffffb8', fontFamily: font.text, fontSize: 14 }}>{deg(d.min, f)}</Text>
            </Pressable>))}
        </ScrollView>
      </View>
      {state === 'fail' && <View style={[st.off, { top: head - 8 }]} pointerEvents="none"><T lang={lang} size={13} color="#fff">{UI.offline[lang]}</T></View>}
      {places}
      <Sheet open={sheet === 'details'} onClose={() => setSheet(null)}><Details day={day} t={t} lang={lang} f={f} /></Sheet>
    </View>
  );
}

const st = StyleSheet.create({
  fill: { flex: 1 }, center: { alignItems: 'center', justifyContent: 'center' },
  white: { backgroundColor: '#fff', minHeight: 52, borderRadius: 26, paddingHorizontal: 28, justifyContent: 'center' },
  head: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  city: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44, paddingHorizontal: 16 },
  caret: { width: 9, height: 9, borderRightWidth: 2.5, borderBottomWidth: 2.5, borderColor: '#fff', transform: [{ rotate: '45deg' }], marginTop: -5 },
  temp: { position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontFamily: font.big, includeFontPadding: false },
  hint: { position: 'absolute', alignSelf: 'center', backgroundColor: '#0b111bb8', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 9 },
  bubble: { alignSelf: 'center', backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 20, paddingVertical: 12, marginHorizontal: 20, maxWidth: 420, minHeight: 48, justifyContent: 'center' },
  tail: { position: 'absolute', top: -7, alignSelf: 'center', width: 18, height: 18, backgroundColor: '#fff', transform: [{ rotate: '45deg' }], borderRadius: 3 },
  day: { width: 70, minHeight: 84, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff14' },
  act: { width: 78, backgroundColor: '#fff' },
  off: { position: 'absolute', alignSelf: 'center', backgroundColor: '#8d1c2d', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 3 },
});
