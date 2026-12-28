// v2.0: Badal. The screens are drawn by v2/ (one page, the same one as the browser preview). This file gives it
// real weather, cities, reminders, the widget, vibration and updates.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Linking, Platform, Settings, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { CITIES } from '../copy';
import { cacheKey, load, save } from '../store';
import { BUILD } from '../update';
import { type Forecast, nowAt, type Place, searchPlaces } from '../weather';
import { FUR } from './fur';
import { HOME } from './homeHtml';
import { type Prefs, readPrefs, writePrefs } from './prefs';
import { allowed, onTap, plan } from './remind';
import { fetchNow } from './fetchNow';
import { toHome } from './toHome';
import { UpdateCard } from './UpdateCard';
import { addWidget, refreshWidget } from './widget';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FRESH = 12 * 60e3;
export default function App() { return <SafeAreaProvider><StatusBar style="light" /><Home /></SafeAreaProvider>; }

function Home() {
  const web = useRef<WebView<{}>>(null), inset = useSafeAreaInsets(), prefs = useRef<Prefs>({ place: CITIES[0], page: {} }), found = useRef<Place[]>([]);
  const run = useRef(0), last = useRef(0), open = useRef(false), ready = useRef(false), care = useRef(false), data = useRef<Forecast | null>(null), [up, setUp] = useState(false);
  const call = (f: string, ...a: unknown[]) => web.current?.injectJavaScript(`window.${f}(${a.map(x => JSON.stringify(x) ?? 'null').join(',')});true;`);
  const show = useCallback(async () => {
    const id = ++run.current, p = prefs.current.place;
    const send = (f: Forecast) => { const d = toHome(f, p.name, Date.now()); if (!d) return false; data.current = f; call('setWeather', d); refreshWidget(prefs.current, f); plan(prefs.current.page, f); return true; };
    const old = await load<Forecast>(cacheKey(p));
    if (id !== run.current) return;
    const have = !!old && nowAt(old, Date.now()).day >= 0 && send(old);
    if (have && Date.now() - old!.fetchedAt < FRESH) { last.current = Date.now(); return; }
    if (!have) call('setWait', 'Looking outside.', p.name);
    try {
      const f = await fetchNow(p); save(cacheKey(p), f);
      if (id === run.current && send(f)) last.current = Date.now();
    } catch { if (id === run.current && !have) call('setWait', 'No internet. Tap me to try again.', p.name); }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 6000); // never stuck on the splash
    const s = AppState.addEventListener('change', a => { if (a !== 'active' || !last.current) return; const d = data.current && toHome(data.current, prefs.current.place.name, Date.now()); if (d) call('setWeather', d); if (Date.now() - last.current > FRESH) show(); });
    // The clock moves on while the app is open: this minute's weather, and a new reading every 12 minutes.
    const m = setInterval(() => {
      if (AppState.currentState !== 'active' || !last.current || !data.current) return;
      if (Date.now() - last.current > FRESH) { show(); return; }
      const d = toHome(data.current, prefs.current.place.name, Date.now()); if (d) call('setWeather', d);
    }, 60e3);
    const b = BackHandler.addEventListener('hardwareBackPress', () => { if (!open.current) return false; call('back'); return true; });
    const n = onTap(() => { care.current = true; if (ready.current) call('openView', 'care'); });
    return () => { clearInterval(m); clearTimeout(t); s.remove(); b.remove(); n(); };
  }, [show]);
  const move = (place: Place) => { prefs.current = { ...prefs.current, place }; writePrefs(prefs.current); show(); };
  const locate = async () => {
    call('setWait', 'Finding you.', 'My location');
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) { show(); return; }
      const c = ((await Location.getLastKnownPositionAsync({ maxAge: 36e5 })) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }))).coords;
      const a = (await Location.reverseGeocodeAsync(c).catch(() => []))[0];
      move({ name: a?.city ?? a?.district ?? a?.subregion ?? 'My location', lat: c.latitude, lon: c.longitude });
    } catch { show(); }
  };
  const heard = async (e: WebViewMessageEvent) => {
    let m: any; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.ready) {
      prefs.current = await readPrefs(); ready.current = true;
      call('setPrefs', prefs.current.page); call('setVersion', `Badal 2.0.${BUILD}`);
      show(); setUp(true);
      if (care.current) call('openView', 'care');
      // Test builds only: "simctl launch … -demo sky:storm:week" opens a chosen look, weather and screen.
      const demo = Platform.OS === 'ios' ? Settings.get('demo') : null;
      if (typeof demo === 'string') setTimeout(() => call('demo', ...demo.split(':')), 1500);
    }
    if (m.ready) setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 2500); // never keep anyone waiting
    if (typeof m.note === 'string') console.log('BADAL', m.note);
    if (m.drawn) SplashScreen.hideAsync().catch(() => {}); // his sharp fur is on the screen
    if (m.prefs) { prefs.current = { ...prefs.current, page: m.prefs }; writePrefs(prefs.current); refreshWidget(prefs.current, data.current); plan(m.prefs, data.current); }
    if (typeof m.open === 'boolean') open.current = m.open;
    if (typeof m.search === 'string') searchPlaces(m.search).then(r => { found.current = r; call('setHits', r.map(({ name, region }, i) => ({ name, region, i })), m.search); }, () => call('setNote', 'Search needs internet.'));
    if (m.city) { const p = typeof m.city.i === 'number' ? found.current[m.city.i] : CITIES.find(c => c.name === m.city.name); if (p) move(p); }
    if (m.here) locate();
    if (m.retry) show();
    if (typeof m.fur === 'string' && FUR[m.fur]) call('fur', m.fur, ...FUR[m.fur]());
    if (m.purr) (m.purr === 2 ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) : Haptics.selectionAsync()).catch(() => {});
    if (m.remind !== undefined) { const ok = !m.remind || (await allowed().catch(() => false)); call('setRemind', ok ? m.remind : null, ok ? '' : 'Turn on notifications for Badal in your phone’s settings first.'); }
    if (m.widget) { if (!(await addWidget())) call('setNote', Platform.OS === 'android' ? 'Hold an empty spot on your Home screen, tap Widgets, then Badal.' : 'The widget is on Android for now.'); }
    if (m.link) Linking.openURL('https://open-meteo.com/').catch(() => {});
    if (m.tick === 1) Haptics.selectionAsync().catch(() => {});
    if (m.tick === 2) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (m.tick === 3) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  // The page already leaves room for the thin iPhone home bar. Android's button bar sits on top of the page, so clear all of it.
  const before = `window.__app=1;document.documentElement&&document.documentElement.style.setProperty('--sb','${Platform.OS === 'ios' ? Math.max(0, inset.bottom - 34) : Math.max(0, inset.bottom - 12)}px');true;`;
  return <View style={s.all}>
    <WebView<{}> ref={web} source={{ html: HOME, baseUrl: 'https://badal.app/' }} originWhitelist={['https://badal.app']} injectedJavaScriptBeforeContentLoaded={before} injectedJavaScript={before} onMessage={heard}
      style={s.all} containerStyle={s.all} bounces={false} scrollEnabled={false} overScrollMode="never" textZoom={100} setSupportMultipleWindows={false} contentInsetAdjustmentBehavior="never" hideKeyboardAccessoryView
      mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback onContentProcessDidTerminate={() => web.current?.reload()} onRenderProcessGone={() => web.current?.reload()} testID="badal" />
    {up && <UpdateCard />}
  </View>;
}
const s = StyleSheet.create({ all: { flex: 1, backgroundColor: '#FFB400' } });
