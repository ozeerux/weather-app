// v2.0: Badal. The screen itself is drawn by v2/ (one WebGL page, the same one as the browser preview);
// this file gives it real weather, the city, vibration and updates.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Settings, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { CITIES } from '../copy';
import { cacheKey, load, save } from '../store';
import { fetchForecast, nowAt, type Forecast, type Place } from '../weather';
import { HOME } from './homeHtml';
import { toHome } from './toHome';
import { UpdateCard } from './UpdateCard';

SplashScreen.preventAutoHideAsync().catch(() => {});
const KEY = 'v2.prefs', HERE = 'My location', FRESH = 30 * 60e3;
type Prefs = { place: Place; look: 'face' | 'sky' };

export default function App() { return <SafeAreaProvider><StatusBar style="auto" /><Home /></SafeAreaProvider>; }

function Home() {
  const web = useRef<WebView<{}>>(null), inset = useSafeAreaInsets(), prefs = useRef<Prefs>({ place: CITIES[0], look: 'face' }), run = useRef(0), last = useRef(0), [up, setUp] = useState(false);
  const call = (f: string, ...a: unknown[]) => web.current?.injectJavaScript(`window.${f}(${a.map(x => JSON.stringify(x)).join(',')});true;`);
  const show = useCallback(async () => {
    const id = ++run.current, p = prefs.current.place, send = (f: Forecast) => { const d = toHome(f, p.name, Date.now()); if (d) call('setWeather', d); return !!d; };
    const old = await load<Forecast>(cacheKey(p));
    if (id !== run.current) return;
    const have = !!old && nowAt(old, Date.now()).day >= 0 && send(old);
    if (have && Date.now() - old!.fetchedAt < FRESH) { last.current = Date.now(); return; }
    if (!have) call('setWait', 'Looking outside.', p.name);
    try {
      const f = await fetchForecast(p);
      save(cacheKey(p), f);
      if (id === run.current) { send(f); last.current = Date.now(); }
    } catch { if (id === run.current && !have) call('setWait', 'No internet. Tap me to try again.', p.name); }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 6000); // never stuck on the splash
    const s = AppState.addEventListener('change', a => { if (a === 'active' && last.current && Date.now() - last.current > FRESH) show(); });
    return () => { clearTimeout(t); s.remove(); };
  }, [show]);
  const pick = async (name: string) => {
    let place = CITIES.find(c => c.name === name);
    if (name === HERE) {
      call('setWait', 'Finding you.', HERE);
      try {
        if ((await Location.requestForegroundPermissionsAsync()).granted) {
          const { coords: c } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
          const a = (await Location.reverseGeocodeAsync(c).catch(() => []))[0];
          place = { name: a?.city ?? a?.district ?? HERE, lat: c.latitude, lon: c.longitude };
        }
      } catch { /* no location: stay with the last city */ }
    }
    if (place) { prefs.current = { ...prefs.current, place }; save(KEY, prefs.current); }
    call('setCities', [HERE, ...CITIES.map(c => c.name)], prefs.current.place.name);
    show();
  };
  const heard = async (e: WebViewMessageEvent) => {
    let m: any; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.ready) {
      const p = await load<Prefs>(KEY); if (p?.place?.name) prefs.current = p;
      call('setCities', [HERE, ...CITIES.map(c => c.name)], prefs.current.place.name);
      if (prefs.current.look === 'sky') call('demo', 'sky');
      show(); setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 350); setUp(true);
      // Test builds only: "simctl launch … -demo sky:storm" opens a chosen look and weather.
      const demo = Platform.OS === 'ios' ? Settings.get('demo') : null;
      if (typeof demo === 'string') call('demo', ...demo.split(':'));
    }
    if (m.look) { prefs.current = { ...prefs.current, look: m.look }; save(KEY, prefs.current); }
    if (m.city) pick(m.city);
    if (m.retry) show();
    if (m.tick === 1) Haptics.selectionAsync().catch(() => {});
    if (m.tick === 2) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  // The page already leaves room for the iPhone home bar (34). A taller Android button bar needs the rest.
  const before = `window.__app=1;document.documentElement.style.setProperty('--sb','${Math.max(0, inset.bottom - 34)}px');true;`;
  return <View style={s.all}>
    <WebView<{}> ref={web} source={{ html: HOME, baseUrl: 'https://badal.app/' }} originWhitelist={['https://badal.app']} injectedJavaScriptBeforeContentLoaded={before} injectedJavaScript={before} onMessage={heard}
      style={s.all} containerStyle={s.all} bounces={false} scrollEnabled={false} overScrollMode="never" textZoom={100} setSupportMultipleWindows={false} contentInsetAdjustmentBehavior="never" hideKeyboardAccessoryView
      onContentProcessDidTerminate={() => web.current?.reload()} onRenderProcessGone={() => web.current?.reload()} testID="badal" />
    {up && <UpdateCard />}
  </View>;
}
const s = StyleSheet.create({ all: { flex: 1, backgroundColor: '#FFB400' } });
