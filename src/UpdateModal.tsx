import React, { useEffect, useRef, useState } from 'react';
import { AppState, Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import type { Lang } from './copy';
import { KID, RATIO } from './kidImages';
import { T } from './Sheets';
import { BASE, BUILD, newer, Update } from './update';
import { font } from './ui';

const t = (en: string, ur: string) => ({ en, ur });
const W = {
  title: t('A new version is here', 'نیا ورژن آ گیا ہے'), go: t('Update now', 'ابھی اپ ڈیٹ کریں'), later: t('Later', 'بعد میں'), again: t('Try again', 'دوبارہ کوشش'),
  busy: t('Downloading', 'ڈاؤن لوڈ ہو رہا ہے'), restart: t('He is changing clothes. The app restarts by itself.', 'یہ کپڑے بدل رہا ہے۔ ایپ خود دوبارہ کھلے گی۔'),
  apk: t('This one needs a new app file. It downloads in your browser: open it and tap Update. Your streak stays safe.', 'اس کے لیے نئی ایپ فائل چاہیے۔ یہ براؤزر میں ڈاؤن لوڈ ہو گی، اسے کھول کر Update دبائیں۔ آپ کا سلسلہ محفوظ رہے گا۔'),
  bad: t("The update didn't finish. Your app still works. Check your internet and try again.", 'اپ ڈیٹ مکمل نہیں ہوئی۔ آپ کی ایپ ٹھیک ہے۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔'),
};

/** Looks for a new version when the app opens or comes back, and shows it once `quiet` is false. */
export function UpdateModal({ lang, quiet }: { lang: Lang; quiet: boolean }) {
  const [up, setUp] = useState<Update | null>(null), [step, setStep] = useState<'ask' | 'busy' | 'bad'>('ask');
  const { downloadProgress } = Updates.useUpdates(), looked = useRef(0), hidden = useRef(0);
  useEffect(() => {
    if (!BASE || !BUILD) return;
    const look = async () => {
      if (Date.now() - looked.current < 60e3) return;
      looked.current = Date.now();
      try {
        const r = await fetch(`${BASE}/latest.json?t=${Date.now()}`);
        const n = r.ok ? newer(await r.json(), BUILD, Updates.runtimeVersion) : null;
        if (!n || n.build === hidden.current) return;
        if (n.kind === 'design' && !(await Updates.checkForUpdateAsync()).isAvailable) return;
        setUp(n);
      } catch { /* offline: try again next time */ }
    };
    const timer = setTimeout(look, 1500), sub = AppState.addEventListener('change', a => { if (a === 'active') look(); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, []);
  if (!up || quiet) return null;

  const later = () => { if (step === 'busy') return; hidden.current = up.build; setUp(null); setStep('ask'); };
  const go = async () => {
    if (up.kind === 'apk') { Linking.openURL(up.apk).catch(() => {}); later(); return; }
    setStep('busy');
    try { await Updates.fetchUpdateAsync(); await Updates.reloadAsync(); } catch { setStep('bad'); }
  };
  const ur = lang === 'ur', side = { textAlign: ur ? 'right' as const : 'left' as const }, pct = Math.round((downloadProgress ?? 0) * 100);
  return (
    <Modal transparent animationType="fade" onRequestClose={later} statusBarTranslucent navigationBarTranslucent>
      <View style={s.shade}><View style={s.card}>
        <View style={s.art}><Image source={KID.pleasant} style={{ height: 250, width: 250 * RATIO, marginTop: 14 }} /></View>
        <View style={{ padding: 22, gap: 12 }}>
          <T lang={lang} size={23} bold style={[side, !ur && { fontFamily: font.head }]}>{W.title[lang]}</T>
          <Text style={[s.ver, side]}>{up.version}</Text>
          {step === 'busy' ? <View style={{ gap: 12 }} accessibilityLiveRegion="polite">
            <T lang={lang} size={16} bold style={side}>{`${W.busy[lang]} ${pct}%`}</T>
            <View style={s.track}><View style={[s.fill, { width: `${Math.max(4, pct)}%` }, ur && { alignSelf: 'flex-end' }]} /></View>
            <T lang={lang} size={15} color="#566270" style={side}>{W.restart[lang]}</T>
          </View> : <>
            {step === 'bad' ? <T lang={lang} size={16} color="#8d1c2d" style={side}>{W.bad[lang]}</T>
              : up.notes[lang].map(n => <View key={n} style={{ flexDirection: ur ? 'row-reverse' : 'row', gap: 10 }}><View style={[s.dot, ur && { marginTop: 13 }]} /><T lang={lang} size={16} style={[{ flex: 1 }, side]}>{n}</T></View>)}
            {up.kind === 'apk' && <T lang={lang} size={14} color="#566270" style={side}>{W.apk[lang]}</T>}
            <Pressable style={s.btn} accessibilityRole="button" onPress={go}><T lang={lang} size={17} bold color="#fff">{(step === 'bad' ? W.again : W.go)[lang]}</T></Pressable>
            <Pressable style={s.later} accessibilityRole="button" onPress={later}><T lang={lang} size={16} bold color="#566270">{W.later[lang]}</T></Pressable>
          </>}
        </View>
      </View></View>
    </Modal>);
}
const s = StyleSheet.create({
  shade: { flex: 1, backgroundColor: '#0b111bcc', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, borderRadius: 32, backgroundColor: '#fff', overflow: 'hidden' },
  art: { height: 176, backgroundColor: '#f2b632', alignItems: 'center', overflow: 'hidden' },
  ver: { fontFamily: font.text, fontSize: 14, color: '#566270', marginTop: -8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#b3293a', marginTop: 7 },
  track: { height: 12, borderRadius: 6, backgroundColor: '#e9edf0', overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6, backgroundColor: '#b3293a' },
  btn: { minHeight: 54, borderRadius: 27, backgroundColor: '#b3293a', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  later: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginBottom: -8 },
});
