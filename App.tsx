import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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
import { Chai, ClimbScreen, Peak, PackScreen } from './src/Climb';
import { G, Lang, lineFor, outlookText, sky, UI, weekday } from './src/copy';
import { addDays, Game, gameDay, liveStreak, NEW_GAME, Result, settle, SPOTS, tickle } from './src/game';
import { Glass } from './src/Glass';
import { Kid, KidHandle } from './src/Kid';
import { FACE, RATIO } from './src/kidImages';
import { mix, paletteAt } from './src/palette';
import { allowReminders, onReminderTap, planReminders } from './src/remind';
import { native, Scene, Weather } from './src/Scene';
import { Details, Places, Sheet, T } from './src/Sheets';
import { cacheKey, FIRST, GAME, load, PREFS, Prefs, save } from './src/store';
import { Timeline } from './src/Timeline';
import { UpdateModal } from './src/UpdateModal';
import { refreshWidget } from './src/widgetTask';
import { deg, font, urdu } from './src/ui';
import { fetchForecast, Forecast, hourAt, isFog, isNight, isSnow, isThunder, moodOf, nowAt, outlook, Place, tempAt } from './src/weather';

SplashScreen.preventAutoHideAsync().catch(() => {});
const STALE = 30 * 60e3;

export default function App() {
  const [fonts, fontError] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold, Figtree_500Medium, Figtree_700Bold, NotoNastaliqUrdu_600SemiBold });
  const [prefs, setPrefs] = useState<Prefs | null>(null), [game, setGame] = useState<Game | null>(null), [first, setFirst] = useState(false);
  useEffect(() => { load<Prefs>(PREFS).then(p => { setFirst(!p); setPrefs(p ?? FIRST); }); load<Game>(GAME).then(g => setGame({ ...NEW_GAME, ...g })); }, []);
  const ready = (fonts || fontError) && prefs && game;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;
  return <SafeAreaProvider><StatusBar style="light" /><Home prefs={prefs} game={game} setGame={g => { setGame(g); save(GAME, g); }} first={first} setPrefs={p => { setPrefs(p); save(PREFS, p); }} /></SafeAreaProvider>;
}

function Home({ prefs, game, setGame, first, setPrefs }: { prefs: Prefs; game: Game; setGame: (g: Game) => void; first: boolean; setPrefs: (p: Prefs) => void }) {
  const { place, lang, f } = prefs, { width: W, height: H } = useWindowDimensions(), inset = useSafeAreaInsets();
  const [data, setData] = useState<Forecast | null>(null), [state, setState] = useState<'loading' | 'ok' | 'stale' | 'fail'>('loading');
  const [clock, setClock] = useState(Date.now());
  const [sel, setSel] = useState<{ day: number; t: number } | null>(null); // null means "now"
  const [line, setLine] = useState(0), [quip, setQuip] = useState<{ text: string; found: number } | null>(null), [wiped, setWiped] = useState(false);
  const [sheet, setSheet] = useState<'places' | 'details' | 'pack' | 'climb' | 'remind' | null>(first ? 'places' : null), [still, setStill] = useState(false);
  const him = useRef<KidHandle>(null), lean = useRef(new Animated.Value(0)).current, flash = useRef(new Animated.Value(0)).current, lastHour = useRef(-1), run = useRef(0);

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

  // The nightly game. A reminder can bring people here before the forecast has loaded, so the screens wait for it.
  const [result, setResult] = useState<Result | null>(null), here = new Date(clock), gday = gameDay(here), packed = game.last === gday;
  useEffect(() => onReminderTap(() => { setClock(Date.now()); setSheet('pack'); }), []);
  const nowDay = data && now && now.day >= 0 ? data.days[now.day] : undefined;
  useEffect(() => {
    if (!nowDay) return;
    const r = settle(game, nowDay.date, nowDay);
    if (r.game !== game) setGame(r.game);
    if (r.result) { setResult(r.result); if (r.result.hit) him.current?.cheer(); }
  }, [nowDay, game]);
  useEffect(() => { planReminders(game, data, lang); }, [game.remind?.h, game.remind?.m, game.last, game.streak, data, lang]);
  useEffect(() => { if (data) refreshWidget(prefs, data); }, [data, place, lang, f]);
  const setRemind = async (r: Game['remind']) => { if (r && !(await allowReminders().catch(() => false))) return false; setGame({ ...game, remind: r }); return true; };

  const current = useRef(at); current.current = at;
  const drag = useCallback((nt: number, vx: number) => {
    const c = current.current; if (!c) return;
    setSel({ day: c.day, t: nt });
    Animated.spring(lean, { toValue: Math.max(-1, Math.min(1, vx * 0.9)), friction: 6, useNativeDriver: native }).start();
    him.current?.walk(vx); setQuip(null);
    if (Math.floor(nt) !== lastHour.current) { lastHour.current = Math.floor(nt); Haptics.selectionAsync().catch(() => {}); }
  }, [lean]);
  const dragEnd = useCallback(() => { him.current?.stop(); Animated.spring(lean, { toValue: 0, friction: 3.5, useNativeDriver: native }).start(); }, [lean]);
  const tap = useCallback(() => { setQuip(null); setLine(n => n + 1); him.current?.talk(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }, []);
  const onWiped = useCallback(() => { setWiped(true); him.current?.cheer(); }, []);
  // Where he stands, so a finger on the glass can be turned into a place on him.
  const box = useRef({ x: 0, y: 0 }), onFinger = useCallback((p: { x: number; y: number } | null) => him.current?.look(p && { x: p.x - box.current.x, y: p.y - box.current.y }), []);
  const touch = (x: number, y: number) => {
    const spot = him.current?.touch(x - box.current.x, y - box.current.y);
    if (!spot) { tap(); return; }
    const r = tickle(game, gday, spot);
    if (r.game !== game) setGame(r.game);
    setQuip({ text: (r.gain ? G.tickleAll : G.tickle[spot])[lang], found: r.found });
    if (r.gain) { him.current?.cheer(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };
  useEffect(() => { if (!quip) return; const timer = setTimeout(() => setQuip(null), 4500); return () => clearTimeout(timer); }, [quip]);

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
      <Kid mood={state === 'fail' ? 'storm' : 'pleasant'} size={Math.min(330, H * 0.4)} still={still} only />
      <T lang={lang} size={19} bold color="#fff" style={{ textAlign: 'center' }}>{state === 'fail' ? UI.fail[lang] : UI.loading[lang]}</T>
      {state === 'fail' && <Pressable style={st.white} accessibilityRole="button" onPress={() => refresh(place, true)}><T lang={lang} bold>{UI.retry[lang]}</T></Pressable>}
      {state === 'fail' && <Pressable style={{ padding: 12 }} accessibilityRole="button" onPress={() => setSheet('places')}><T lang={cityLang} bold color="#fff">{cityName}</T></Pressable>}
      {places}
    </View>);

  // Everything is one screen: panel at the bottom, he stands on top of it, the number fills what is left.
  const small = H < 700, panel = (small ? 268 : 304) + Math.max(inset.bottom, 10), feet = H - panel;
  const head = inset.top + 10, numTop = head + (lang === 'ur' ? 88 : 72), up = small ? 34 : 48, room = feet - up - numTop; // `up` lifts his feet clear of the speech bubble
  const num = Math.min(W * 0.5, 220, room * 0.52), kid = Math.min(W * 0.98, 400, room * 0.82);
  box.current = { x: (W - kid * RATIO) / 2, y: feet - up - kid + 6 };
  const askPack = !sel && !packed && !result && line === 0 && (here.getHours() >= 18 || here.getHours() < 4);
  const talk = result ? G.result(result.hit, result.pick, result.real, result.gain, lang) : askPack ? G.ask[lang] : null;
  const isNow = !sel, night = isNight(day, t), snowing = isSnow(hour);
  const fog = mood === 'rain' || mood === 'smog' || mood === 'cold' || isFog(hour);
  const next = outlook(day, t), nextText = outlookText(next, lang);
  // "Rain until 5 pm" already says it is raining, so the condition is only added when it is news.
  const headline = next.kind === 'at' || next.kind === 'dry' || isThunder(hour) ? sky(hour, lang) + (lang === 'ur' ? '، ' : '. ') + nextText : nextText;
  const label = deg(tempAt(day, t), f), today = Math.max(0, now!.day);
  return (
    <View style={[st.fill, { backgroundColor: pal.panel }]}>
      <View style={{ height: feet + 24, overflow: 'hidden' }}>
        <Scene mood={mood} day={day} t={step} pal={pal} snowing={snowing} cloudy={hour.code >= 3} w={W} h={feet + 24} ground={feet + 6 - up} />
        <Text allowFontScaling={false} numberOfLines={1} style={[st.temp, { top: numTop - num * 0.2, fontSize: num, lineHeight: num * 1.3, paddingLeft: num * 0.2 }]}>{label}</Text>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#e9ecff', opacity: flash }]} />
        <View pointerEvents="none" style={{ position: 'absolute', top: feet - up - kid + 6, left: 0, right: 0, alignItems: 'center' }}><Kid ref={him} mood={mood} size={kid} lean={lean} still={still} /></View>
        <Weather kind={mood === 'rain' || mood === 'storm' ? mood : snowing ? 'snow' : null} w={W} h={feet + 24} still={still} />
        <Glass on={fog} w={W} h={feet + 24} tint={mix(pal.bottom, pal.light > 0.5 ? '#ffffff' : pal.far, 0.35)} hole={{ y: numTop + num * 0.42, r: num * 0.55 }} onTap={touch} onFinger={onFinger} onWiped={onWiped} />
        {fog && !wiped && <View pointerEvents="none" style={[st.hint, { top: feet - kid * 0.3 }]}><T lang={lang} bold color="#fff">{UI.wipe[lang]}</T></View>}
      </View>

      <View style={[st.head, { top: head }]} pointerEvents="box-none">
        <Pressable onPress={() => setSheet('places')} accessibilityRole="button" accessibilityLabel={`${cityName}. Change city`} style={st.city}>
          <T lang={cityLang} size={21} color="#fff" bold style={cityLang === 'en' && { fontFamily: font.head }}>{cityName}</T><View style={st.caret} />
        </Pressable>
        <T lang={lang} size={16} color="#fff" bold style={{ textAlign: 'center' }}>{headline}</T>
      </View>

      {[0, 1].map(i => <Pressable key={i} onPress={() => setSheet('climb')} accessibilityRole="button" accessibilityLabel={i ? `Climb, ${game.height} metres` : `${liveStreak(game, gday)} night streak`} style={[st.pill, { top: head - 2, [i ? 'right' : 'left']: 12 }]}>
        {i ? <Peak size={20} /> : <Chai size={20} />}<Text style={st.pillT}>{i ? game.height.toLocaleString('en') : liveStreak(game, gday)}</Text></Pressable>)}

      <View style={{ flex: 1, marginTop: -44, paddingBottom: Math.max(inset.bottom, 10), justifyContent: 'space-between' }}>
        <Pressable onPress={() => { if (quip) setQuip(null); else if (result) setResult(null); else if (askPack) setSheet('pack'); else tap(); }} style={[st.bubble, !!talk && { backgroundColor: '#ffe39b' }]} accessibilityLiveRegion="polite">
          <View style={[st.tail, !!talk && { backgroundColor: '#ffe39b' }]} />
          <Text style={[{ color: '#17222e', textAlign: 'center' }, lang === 'ur' ? urdu(14) : { fontFamily: font.strong, fontSize: 16.5, lineHeight: 22 }]}>{quip?.text ?? talk ?? lineFor(mood, hour, night, line, lang)}</Text>
          {quip && <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 6 }} accessibilityLabel={`${quip.found} of 5 spots found today`}>{SPOTS.map((k, i) => <View key={k} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: i < quip.found ? '#b3293a' : '#d9dfe4' }} />)}</View>}
        </Pressable>
        <View style={{ marginTop: small ? 4 : 12 }}><Timeline day={day} t={t} mood={mood} w={W} lang={lang} isNow={isNow} onDrag={drag} onEnd={dragEnd} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          <Pressable style={[st.day, st.act, !packed && { backgroundColor: '#f2b632' }]} accessibilityRole="button" onPress={() => setSheet('pack')}><Image source={FACE[packed && game.open ? game.open.pick : 'pleasant']} style={{ width: 44, height: 44 }} /><T lang={lang} size={15} bold>{(packed ? G.packed : G.pack)[lang]}</T></Pressable>
          <Pressable style={[st.day, st.act]} accessibilityRole="button" onPress={() => setSheet('details')}><T lang={lang} size={15} bold color="#17222e">{UI.details[lang]}</T></Pressable>
          {!isNow && <Pressable style={[st.day, st.act]} accessibilityRole="button" onPress={() => { setSel(null); setLine(0); }}><T lang={lang} size={15} bold>{UI.now[lang]}</T></Pressable>}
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
      <UpdateModal lang={lang} quiet={!!sheet} />
      <PackScreen open={sheet === 'pack'} onClose={() => setSheet(null)} tomorrow={data.days.find(d => d.date === addDays(gday, 1)) ?? null} game={game} today={gday} lang={lang} f={f} still={still} onGame={setGame} onRemind={() => setSheet('remind')} />
      <ClimbScreen open={sheet === 'climb' || sheet === 'remind'} editing={sheet === 'remind'} onClose={() => setSheet(null)} game={game} today={gday} still={still} mood={packed && game.open ? game.open.pick : 'pleasant'} lang={lang} packed={packed} onPack={() => setSheet('pack')} onRemind={setRemind} />
    </View>
  );
}

const st = StyleSheet.create({
  fill: { flex: 1 }, center: { alignItems: 'center', justifyContent: 'center' },
  white: { backgroundColor: '#fff', minHeight: 52, borderRadius: 26, paddingHorizontal: 28, justifyContent: 'center' },
  head: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  city: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44, paddingHorizontal: 16 },
  caret: { width: 9, height: 9, borderRightWidth: 2.5, borderBottomWidth: 2.5, borderColor: '#fff', transform: [{ rotate: '45deg' }], marginTop: -5 },
  pill: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 44, paddingHorizontal: 12, borderRadius: 22, backgroundColor: '#0b111b80' },
  pillT: { color: '#fff', fontFamily: font.head, fontSize: 17, lineHeight: 23 },
  temp: { position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontFamily: font.big, includeFontPadding: false },
  hint: { position: 'absolute', alignSelf: 'center', backgroundColor: '#0b111bb8', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 9 },
  bubble: { alignSelf: 'center', backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 20, paddingVertical: 12, marginHorizontal: 20, maxWidth: 420, minHeight: 48, justifyContent: 'center' },
  tail: { position: 'absolute', top: -7, alignSelf: 'center', width: 18, height: 18, backgroundColor: '#fff', transform: [{ rotate: '45deg' }], borderRadius: 3 },
  day: { width: 70, minHeight: 84, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff14' },
  act: { width: 78, backgroundColor: '#fff' },
  off: { position: 'absolute', alignSelf: 'center', backgroundColor: '#8d1c2d', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 3 },
});
