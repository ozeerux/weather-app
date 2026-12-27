import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { aqiName, CITIES, clockName, hourName, Lang, tips, UI } from './copy';
import { Day, hourAt, moodOf, Place, searchPlaces } from './weather';
import { BUILD } from './update';
import { addWidget, canAddWidget } from './widgetTask';
import { deg, font, urdu } from './ui';

type Say = { lang: Lang; size?: number; bold?: boolean; color?: string; children: string; style?: any };
export function T({ lang, size = 16, bold, color = '#17222e', children, style }: Say) {
  return <Text style={[lang === 'ur' ? urdu(size * 0.86) : { fontFamily: bold ? font.strong : font.text, fontSize: size, lineHeight: size * 1.35 }, { color }, style]}>{children}</Text>;
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: inset.bottom + 16 }]}><View style={s.grab} />{children}</View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Details({ day, t, lang, f }: { day: Day; t: number; lang: Lang; f: boolean }) {
  const h = hourAt(day, t), tip = tips(moodOf(h), h, lang), dir = lang === 'ur' ? 'row-reverse' as const : 'row' as const;
  const facts: [string, string][] = [
    [UI.feels[lang], deg(h.feels, f)], [UI.chance[lang], h.prob + '%'], [UI.humidity[lang], Math.round(h.humidity) + '%'],
    [UI.wind[lang], Math.round(h.wind) + ' km/h'], [UI.uv[lang], String(Math.round(h.uv))], [UI.aqi[lang], h.aqi == null ? '–' : `${Math.round(h.aqi)} · ${aqiName(h.aqi, lang)}`],
    [UI.sunrise[lang], clockName(day.sunrise)], [UI.sunset[lang], clockName(day.sunset)]];
  return (
    <ScrollView style={{ maxHeight: 560 }} contentContainerStyle={{ gap: 18 }}>
      <T lang={lang} size={24} bold style={lang === 'en' && { fontFamily: font.head }}>{hourName(t, lang)}</T>
      <View style={{ gap: 8 }}>
        {([['wear', tip.wear], ['bike', tip.bike], ['air', tip.air]] as const).map(([k, v]) => (
          <View key={k} style={[s.tip, { flexDirection: dir }]}><T lang={lang} bold color="#fff" style={{ width: 58 }}>{UI[k][lang]}</T><T lang={lang} color="#fff" style={{ flex: 1 }}>{v}</T></View>))}
      </View>
      <View>{facts.map(([k, v]) => <View key={k} style={[s.fact, { flexDirection: dir }]}><T lang={lang} color="#566270">{k}</T><T lang={/[\u0600-\u06ff]/.test(v) ? lang : 'en'} bold style={{ flexShrink: 1 }}>{v}</T></View>)}</View>
    </ScrollView>
  );
}

function Pick({ items, value, onPick }: { items: [string, string][]; value: string; onPick: (v: string) => void }) {
  return <View style={s.pick}>{items.map(([v, label]) => <Pressable key={v} onPress={() => onPick(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }} style={[s.opt, v === value && { backgroundColor: '#b3293a' }]}>
    <T lang={v === 'ur' ? 'ur' : 'en'} bold color={v === value ? '#fff' : '#17222e'}>{label}</T></Pressable>)}</View>;
}

type PlacesProps = { lang: Lang; f: boolean; place: Place; onPlace: (p: Place) => void; onLocate: () => Promise<boolean>; onLang: (l: Lang) => void; onUnit: (f: boolean) => void };
export function Places({ lang, f, place, onPlace, onLocate, onLang, onUnit }: PlacesProps) {
  const [q, setQ] = useState(''), [hits, setHits] = useState<Place[] | null>(null), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    setHits(null); setNote('');
    if (q.trim().length < 2) return;
    let alive = true;
    const timer = setTimeout(() => searchPlaces(q.trim()).then(r => { if (alive) { setHits(r); setNote(r.length ? '' : UI.none[lang]); } }, () => alive && setNote(UI.searchFail[lang])), 350);
    return () => { alive = false; clearTimeout(timer); };
  }, [q, lang]);
  const list = q.trim().length < 2 ? CITIES : hits ?? [];
  const row = lang === 'ur' ? 'row-reverse' as const : 'row' as const;
  return (
    <View style={{ gap: 14 }}>
      <T lang={lang} size={24} bold style={lang === 'en' && { fontFamily: font.head }}>{UI.where[lang]}</T>
      <TextInput value={q} onChangeText={setQ} placeholder={UI.search[lang]} placeholderTextColor="#66727f" autoCorrect={false} returnKeyType="search"
        style={[s.input, lang === 'ur' && { fontFamily: font.ur, fontSize: 13, textAlign: 'right' }]} />
      <Pressable style={s.mine} disabled={busy} accessibilityRole="button" onPress={async () => { Keyboard.dismiss(); setBusy(true); setNote(''); const ok = await onLocate(); setBusy(false); if (!ok) setNote(UI.noLoc[lang]); }}>
        {busy ? <ActivityIndicator color="#fff" /> : <T lang={lang} bold color="#fff">{UI.mine[lang]}</T>}
      </Pressable>
      {!!note && <T lang={lang} color="#8d1c2d">{note}</T>}
      <ScrollView style={{ maxHeight: 200 }} keyboardShouldPersistTaps="handled">
        {list.map(p => <Pressable key={p.lat + ',' + p.lon} accessibilityRole="button" onPress={() => { Keyboard.dismiss(); onPlace(p); }} style={[s.city, { flexDirection: row }, p.name === place.name && p.lat === place.lat && { backgroundColor: '#f3e3cd' }]}>
          <T lang={lang === 'ur' && p.ur ? 'ur' : 'en'} bold>{(lang === 'ur' && p.ur) || p.name}</T>
          {!!p.region && <T lang="en" size={14} color="#566270" style={{ flexShrink: 1 }}>{p.region}</T>}
        </Pressable>)}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pick items={[['en', 'English'], ['ur', 'اردو']]} value={lang} onPick={v => onLang(v as Lang)} />
        <Pick items={[['c', '°C'], ['f', '°F']]} value={f ? 'f' : 'c'} onPick={v => onUnit(v === 'f')} />
      </View>
      {canAddWidget && <Pressable style={s.widget} accessibilityRole="button" onPress={async () => { if (!(await addWidget())) setNote(UI.widgetHow[lang]); }}><T lang={lang} bold>{UI.widget[lang]}</T></Pressable>}
      <Pressable onPress={() => Linking.openURL('https://open-meteo.com/')} accessibilityRole="link"><T lang={lang} size={13} color="#566270">{UI.credit[lang]}</T></Pressable>
      {BUILD > 0 && <T lang="en" size={13} color="#566270" style={{ marginTop: -8 }}>{`Version 1.0.${BUILD}`}</T>}
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
  grab: { width: 44, height: 5, borderRadius: 3, backgroundColor: '#ccd4db', alignSelf: 'center', marginBottom: 14 },
  tip: { backgroundColor: '#b3293a', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 11, gap: 10, alignItems: 'center' },
  fact: { justifyContent: 'space-between', alignItems: 'center', gap: 16, minHeight: 44, borderBottomWidth: 1, borderColor: '#e9edf0' },
  input: { minHeight: 52, borderRadius: 16, backgroundColor: '#eef2f5', paddingHorizontal: 16, fontFamily: font.text, fontSize: 16, color: '#17222e' },
  mine: { minHeight: 52, borderRadius: 16, backgroundColor: '#b3293a', alignItems: 'center', justifyContent: 'center' },
  widget: { minHeight: 48, borderRadius: 16, backgroundColor: '#f2b632', alignItems: 'center', justifyContent: 'center' },
  city: { minHeight: 48, borderRadius: 14, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  pick: { flexDirection: 'row', backgroundColor: '#eef2f5', borderRadius: 16, padding: 4, flex: 1 },
  opt: { flex: 1, minHeight: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
