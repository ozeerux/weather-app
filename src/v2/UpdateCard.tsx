import React, { useEffect, useRef, useState } from 'react';
import { AppState, Image, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import { BASE, BUILD, newer, type Update } from '../update';

/** Looks for a new version when the app opens or comes back, and offers it. */
export function UpdateCard() {
  const [up, setUp] = useState<Update | null>(null), [step, setStep] = useState<'ask' | 'busy' | 'bad'>('ask');
  const { downloadProgress } = Updates.useUpdates(), looked = useRef(0), hidden = useRef(0);
  useEffect(() => {
    if (!BASE || !BUILD || Platform.OS !== 'android') return;
    const look = async () => {
      if (Date.now() - looked.current < 60e3) return;
      looked.current = Date.now();
      try {
        const r = await fetch(`${BASE}/latest.json?t=${Date.now()}`), n = r.ok ? newer(await r.json(), BUILD, Updates.runtimeVersion) : null;
        if (!n || n.build === hidden.current || (n.kind === 'design' && !(await Updates.checkForUpdateAsync()).isAvailable)) return;
        setUp(n);
      } catch { /* offline: try again next time */ }
    };
    const timer = setTimeout(look, 2500), sub = AppState.addEventListener('change', a => { if (a === 'active') look(); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, []);
  if (!up) return null;
  const later = () => { if (step === 'busy') return; hidden.current = up.build; setUp(null); setStep('ask'); };
  const go = async () => {
    if (up.kind === 'apk') { Linking.openURL(up.apk).catch(() => {}); later(); return; }
    setStep('busy');
    try { await Updates.fetchUpdateAsync(); await Updates.reloadAsync(); } catch { setStep('bad'); }
  };
  const pct = Math.round((downloadProgress ?? 0) * 100);
  return <Modal transparent animationType="fade" onRequestClose={later} statusBarTranslucent navigationBarTranslucent>
    <View style={s.shade}><View style={s.card}>
      <View style={s.art}><Image source={require('../../assets/badal.png')} style={s.him} /></View>
      <View style={s.body}>
        <Text style={s.h}>Badal has something new</Text>
        {step === 'busy' ? <Text style={s.t} accessibilityLiveRegion="polite">{`Downloading ${pct}%. The app restarts by itself.`}</Text> : <>
          {step === 'bad' ? <Text style={s.t}>The update didn’t finish. Your app still works. Check your internet and try again.</Text> : up.notes.en.map(n => <Text key={n} style={s.t}>{`•  ${n}`}</Text>)}
          {up.kind === 'apk' && <Text style={s.t}>This one needs a new app file. It downloads in your browser: open it and tap Update.</Text>}
          <Pressable style={s.btn} accessibilityRole="button" onPress={go}><Text style={s.bt}>{step === 'bad' ? 'Try again' : 'Update now'}</Text></Pressable>
          <Pressable style={s.later} accessibilityRole="button" onPress={later}><Text style={[s.bt, { color: '#5A2400' }]}>Later</Text></Pressable></>}
      </View></View></View>
  </Modal>;
}
const s = StyleSheet.create({
  shade: { flex: 1, backgroundColor: '#000a', alignItems: 'center', justifyContent: 'center', padding: 24 }, card: { width: '100%', maxWidth: 380, borderRadius: 32, backgroundColor: '#fff', overflow: 'hidden' },
  art: { height: 170, backgroundColor: '#2A62FF', alignItems: 'center', overflow: 'hidden' }, him: { width: 230, height: 239, marginTop: 14 }, body: { padding: 22, gap: 10 },
  h: { fontSize: 23, fontWeight: '800', color: '#3A1700' }, t: { fontSize: 16, lineHeight: 22, color: '#3A1700' },
  btn: { minHeight: 54, borderRadius: 18, backgroundColor: '#5A2400', alignItems: 'center', justifyContent: 'center', marginTop: 6 }, bt: { fontSize: 17, fontWeight: '700', color: '#fff' }, later: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
