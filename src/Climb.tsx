import React, { useState } from 'react';
import { Image, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path } from 'react-native-svg';
import { G, Lang, weekday } from './copy';
import { addDays, Game, liveStreak, nextPeak, pack, PEAKS, START, TOP } from './game';
import { BigFace, Kid, KidHandle } from './Kid';
import { FACE, MOODS, RATIO } from './kidImages';
import { paletteAt } from './palette';
import { Scene } from './Scene';
import { T } from './Sheets';
import { Day, Mood } from './weather';
import { deg, font } from './ui';

export const Chai = ({ size = 22, full = true }: { size?: number; full?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M4 9h13l-1.500 10.500a1.500 1.500 0 0 1-1.500 1.300H7a1.500 1.500 0 0 1-1.500-1.300z" fill={full ? '#f2b632' : 'none'} stroke="#f2b632" strokeWidth={1.6} /><Path d="M16.500 11.500h2a2.300 2.300 0 0 1 0 4.600h-2.300M8.500 6.500q-1.300-1.500 0-3M12.500 6.500q-1.300-1.500 0-3" fill="none" stroke="#f2b632" strokeWidth={1.6} strokeLinecap="round" /></Svg>);
export const Peak = ({ size = 22 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M1.500 20.500L9 6l4 7 2.500-3.500 7 11z" fill="#fff" /><Path d="M9 6l2.600 4.600-1.700 1.200-1.300-1.200-1.900 1z" fill="#f2b632" /></Svg>);

/* ---------- packing screen ---------- */
type PackProps = { open: boolean; onClose: () => void; tomorrow: Day | null; game: Game; today: string; lang: Lang; f: boolean; still: boolean; onGame: (g: Game) => void; onRemind: () => void };
export function PackScreen({ open, ...p }: PackProps) {
  return <Modal visible={open} animationType="slide" onRequestClose={p.onClose} statusBarTranslucent navigationBarTranslucent>{open && <Packing {...p} />}</Modal>;
}
function Packing({ onClose, tomorrow, game, today, lang, f, still, onGame, onRemind }: Omit<PackProps, 'open'>) {
  const { width: W, height: H } = useWindowDimensions(), inset = useSafeAreaInsets();
  const already = game.last === today;
  const [i, setI] = useState(() => Math.max(0, MOODS.indexOf(already && game.open ? game.open.pick : 'pleasant')));
  const [won, setWon] = useState<{ gain: number; spareWon: boolean; spareUsed: number } | null>(null), him = React.useRef<KidHandle>(null), box = React.useRef({ x: 0, y: 0 });
  const pick = MOODS[i];
  const turn = (d: number) => { setI(n => (n + d + MOODS.length) % MOODS.length); Haptics.selectionAsync().catch(() => {}); };
  const pan = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: e => him.current?.look({ x: e.nativeEvent.locationX - box.current.x, y: e.nativeEvent.locationY - box.current.y }),
    onPanResponderMove: (_, g) => him.current?.look({ x: g.moveX - box.current.x, y: g.moveY - box.current.y }),
    onPanResponderRelease: (_, g) => { him.current?.look(null); if (Math.abs(g.dx) > 30) turn(g.dx < 0 ? 1 : -1); else him.current?.touch(g.x0 - box.current.x, g.y0 - box.current.y); },
    onPanResponderTerminate: () => him.current?.look(null),
  }), []);
  // The backdrop shows a plain noon sky, so it gives nothing away about tomorrow.
  const sky: Day = { date: today, max: 0, min: 0, code: 0, sunrise: 6, sunset: 18, hours: [] };
  const pal = React.useMemo(() => paletteAt(pick, sky, 19.5), [pick]);
  const small = H < 700, foot = (small ? 258 : 270) + Math.max(inset.bottom, 12), ground = H - foot, kid = Math.min(ground - inset.top - (small ? 112 : 150), 430, W);
  box.current = won ? { x: W / 2 - 310, y: 0 } : { x: (W - kid * RATIO) / 2, y: ground - kid + 6 };
  React.useEffect(() => { if (!won) return; const a = setTimeout(() => him.current?.cheer(), 350), b = setInterval(() => him.current?.cheer(), 5200); return () => { clearTimeout(a); clearInterval(b); }; }, [won]);
  const wet = tomorrow ? Math.max(...tomorrow.hours.slice(7, 22).map(h => h.prob)) : 0, gust = tomorrow ? Math.max(...tomorrow.hours.slice(7, 22).map(h => h.gust)) : 0;
  const airs = tomorrow ? tomorrow.hours.slice(7, 22).map(h => h.aqi).filter((x): x is number => x != null) : [];
  const clues: [string, string][] = tomorrow ? [[G.high[lang], deg(tomorrow.max, f)], [G.low[lang], deg(tomorrow.min, f)], [G.rain[lang], Math.round(wet) + '%'], [G.wind[lang], String(Math.round(gust))], [G.air[lang], airs.length ? String(Math.round(Math.max(...airs))) : '–']] : [];
  const go = () => {
    const r = pack(game, today, pick);
    onGame(r.game); setWon(r);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <View style={{ flex: 1, backgroundColor: pal.panel }}>
      <View {...pan.panHandlers} style={{ height: ground + 26, overflow: 'hidden' }} accessible accessibilityRole="adjustable" accessibilityLabel={G.title[lang]} accessibilityValue={{ text: G.kit[pick][lang] }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={e => turn(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
        <Scene mood={pick} day={sky} t={19.5} pal={pal} snowing={false} cloudy={false} w={W} h={ground + 26} ground={ground + 4} />
        {won ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}><BigFace ref={him} mood={pick} width={Math.min(W, 460)} height={ground + 26} still={still} /></View>
          : <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: ground - kid + 6, alignItems: 'center' }}><Kid ref={him} mood={pick} size={kid} still={still} /></View>}
      </View>
      <View style={[s.top, { top: inset.top + 10 }]} pointerEvents="box-none">
        <T lang={lang} size={26} bold color="#fff" style={[{ textAlign: 'center' }, lang === 'en' && { fontFamily: font.head }, !!won && { textShadowColor: '#000000a0', textShadowRadius: 12 }]}>{won ? G.done[lang] : G.title[lang]}</T>
        {!won && <T lang={lang} size={15} color="#fff" style={{ textAlign: 'center' }}>{G.swipe[lang]}</T>}
      </View>
      {!won && [-1, 1].map(d => <Pressable key={d} onPress={() => turn(d)} accessibilityRole="button" accessibilityLabel={d < 0 ? 'Previous outfit' : 'Next outfit'} style={[s.arrow, { top: ground - kid * 0.45, [d < 0 ? 'left' : 'right']: 12 }]}><View style={[s.chev, { transform: [{ rotate: d < 0 ? '135deg' : '-45deg' }], marginLeft: d < 0 ? 5 : -5 }]} /></Pressable>)}
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: Math.max(inset.bottom, 12) + 4, justifyContent: 'space-between' }}>
        {won ? <View style={{ gap: 10, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Chai size={42} /><Text style={s.big}>{game.streak}</Text><T lang={lang} size={19} bold color="#fff">{G.nights[lang]}</T></View>
          {won.gain > 0 && <Text style={s.gain}>{`+${won.gain} m`}</Text>}
          {(won.spareWon || won.spareUsed > 0) && <T lang={lang} size={15} color="#fff" style={{ textAlign: 'center' }}>{won.spareWon ? G.spareWon[lang] : G.spareUsed[lang]}</T>}
        </View> : <View style={{ gap: small ? 10 : 16 }}>
          <T lang={lang} size={23} bold color="#fff" style={[{ textAlign: 'center' }, lang === 'en' && { fontFamily: font.head }]}>{G.kit[pick][lang]}</T>
          <View style={s.clues}>{clues.map(([k, v]) => <View key={k} style={{ alignItems: 'center' }}><Text style={s.clue}>{v}</Text><T lang={lang} size={13} color="#ffffffc0">{k}</T></View>)}</View>
        </View>}
        <View style={{ gap: 8 }}>
          {won && !game.remind && <Pressable style={[s.btn, { backgroundColor: '#ffffff26' }]} accessibilityRole="button" onPress={onRemind}><T lang={lang} size={17} bold color="#fff">{G.remind[lang]}</T></Pressable>}
          <Pressable style={s.btn} accessibilityRole="button" onPress={won ? onClose : go}><T lang={lang} size={18} bold>{won ? (lang === 'en' ? 'Good night' : 'شب بخیر') : already ? G.change[lang] : G.go[lang]}</T></Pressable>
          {!won && <Pressable style={{ minHeight: 40, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" onPress={onClose}><T lang={lang} size={15} bold color="#ffffffc0">{lang === 'en' ? 'Not now' : 'ابھی نہیں'}</T></Pressable>}
        </View>
      </View>
    </View>
  );
}

/* ---------- the climb ---------- */
const MH = 760, yOf = (m: number) => MH - 60 - ((m - START) / (TOP - START)) * (MH - 170);
// The trail zigzags up the mountain and narrows towards the top.
const xOf = (m: number, w: number) => { const k = (m - START) / (TOP - START); return w / 2 + Math.sin(k * Math.PI * 5 + 0.6) * (w * 0.3) * (1 - k * 0.85) * (1 - Math.exp(-(1 - k) * 9)); };

type ClimbProps = { open: boolean; onClose: () => void; game: Game; today: string; still: boolean; mood: Mood; lang: Lang; packed: boolean; onPack: () => void; onRemind: (r: Game['remind']) => Promise<boolean>; editing: boolean };
export function ClimbScreen({ open, ...p }: ClimbProps) {
  return <Modal visible={open} animationType="slide" onRequestClose={p.onClose} statusBarTranslucent navigationBarTranslucent>{open && <Climb {...p} />}</Modal>;
}
function Climb({ onClose, game, today, still, mood, lang, packed, onPack, onRemind, editing }: Omit<ClimbProps, 'open'>) {
  const { width } = useWindowDimensions(), W = Math.min(width, 520), inset = useSafeAreaInsets(), streak = liveStreak(game, today), next = nextPeak(game.height);
  const trail = (to: number) => { let d = ''; for (let m = START; m < to; m += 60) d += `${d ? 'L' : 'M'}${xOf(m, W).toFixed(1)} ${yOf(m).toFixed(1)}`; return d + `L${xOf(to, W).toFixed(1)} ${yOf(to).toFixed(1)}`; };
  const row = lang === 'ur' ? 'row-reverse' as const : 'row' as const;
  const face = React.useRef<KidHandle>(null), FH = 236;
  // He watches the finger, and looks down the mountain while it scrolls. Until his bag is packed he is bored.
  const watch = (x: number, y: number) => face.current?.look({ x: x + 368 * (W / 460) - W / 2, y: y - inset.top - 64 + 415 * (W / 460) - FH * 0.56 });
  const hx = xOf(game.height, W), hy = yOf(game.height);
  return (
    <View style={{ flex: 1, backgroundColor: '#f2b632' }}>
      <ScrollView onTouchStart={e => watch(e.nativeEvent.pageX, e.nativeEvent.pageY)} onTouchMove={e => watch(e.nativeEvent.pageX, e.nativeEvent.pageY)} onTouchEnd={() => face.current?.look(null)} onScrollEndDrag={() => face.current?.look(null)}
        contentContainerStyle={{ paddingTop: inset.top + 60, alignItems: 'center' }}>
        <BigFace ref={face} mood={mood} width={W} height={FH} still={still} bored={!packed} />
        <View style={{ width: '100%', alignItems: 'center', backgroundColor: '#17305c', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -30, paddingTop: 14, paddingBottom: inset.bottom + 24 }}>
        <View style={{ width: W, paddingHorizontal: 20, gap: 14 }}>
          <View style={{ flexDirection: row, alignItems: 'center', gap: 12 }}><Chai size={54} /><Text style={[s.big, { fontSize: 62, lineHeight: 70 }]}>{streak}</Text><T lang={lang} size={20} bold color="#fff">{G.nights[lang]}</T></View>
          <View style={s.week}>{Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map(d => <View key={d} style={{ alignItems: 'center', gap: 2 }}><Chai size={30} full={game.days.includes(d)} /><T lang={lang} size={13} color={d === today ? '#fff' : '#ffffffa8'} bold={d === today}>{weekday(d, lang)}</T></View>)}</View>
          <T lang={lang} size={15} color="#ffffffd0" style={{ textAlign: lang === 'ur' ? 'right' : 'left' }}>{`${G.best[lang]}: ${game.best}   ·   ${G.spare[lang]}: ${game.spare}`}</T>
          {!packed && <Pressable style={s.btn} accessibilityRole="button" onPress={onPack}><T lang={lang} size={17} bold>{G.ask[lang]}</T></Pressable>}
          <Reminder game={game} lang={lang} onRemind={onRemind} startOpen={editing} />
        </View>
        <View style={{ width: W, height: MH, marginTop: 6 }}>
          <Svg width={W} height={MH} style={StyleSheet.absoluteFill}>
            <Path d={`M0 ${MH}V${MH * 0.62}L${W * 0.16} ${MH * 0.5}L${W * 0.3} ${MH * 0.6}L${W * 0.72} ${MH * 0.42}L${W} ${MH * 0.58}V${MH}z`} fill="#24457a" />
            <Path d={`M${-W * 0.12} ${MH}L${W * 0.2} ${MH * 0.52}L${W * 0.3} ${MH * 0.47}L${W * 0.5} 92L${W * 0.66} ${MH * 0.36}L${W * 0.8} ${MH * 0.5}L${W * 1.12} ${MH}z`} fill="#3f6ba6" />
            <Path d={`M${W * 0.5} 92L${W * 0.66} ${MH * 0.36}L${W * 0.8} ${MH * 0.5}L${W * 1.12} ${MH}H${W * 0.62}L${W * 0.56} ${MH * 0.6}L${W * 0.6} ${MH * 0.4}z`} fill="#2f568d" />
            <Path d={`M${W * 0.5} 92L${W * 0.605} ${MH * 0.272}l-${W * 0.05} -18l-${W * 0.045} 30l-${W * 0.05} -34l-${W * 0.07} 22z`} fill="#eef6fc" />
            <Path d={trail(TOP)} stroke="#fff" strokeOpacity={0.45} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" fill="none" />
            {game.height > START && <Path d={trail(game.height)} stroke="#f2b632" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
            {PEAKS.map(p => <Circle key={p.m} cx={xOf(p.m, W)} cy={yOf(p.m)} r={8} fill={game.height >= p.m ? '#f2b632' : '#17305c'} stroke="#fff" strokeWidth={2.5} />)}
          </Svg>
          {PEAKS.map(p => { // Near the summit the labels step clear of the snow, on alternating sides.
            const x = xOf(p.m, W), high = p.m > 7000 && p.m < TOP, right = p.m === TOP || p.m === 7708 || (x < W / 2 && !high), gap = high ? 52 : 16; return <View key={p.m} pointerEvents="none" style={[s.peak, right ? { left: x + gap } : { right: W - x + gap, alignItems: 'flex-end' }, { top: yOf(p.m) - 19 }]}>
            <T lang={lang} size={15} bold color="#fff" style={lang === 'ur' && { lineHeight: 22 }}>{p[lang]}</T><Text style={s.metres}>{p.m.toLocaleString('en')} m</Text></View>; })}
          <View pointerEvents="none" style={[s.me, { left: hx - 30, top: hy - 30 }]}><Image source={FACE[mood]} style={{ width: 52, height: 52 }} /></View>
        </View>
        <View style={{ width: W, paddingHorizontal: 20, gap: 8 }}>
          <T lang={lang} size={20} bold color="#fff">{next ? G.toGo(next.m - game.height, next, lang) : G.top[lang]}</T>
          <T lang={lang} size={15} color="#ffffffd0">{G.how[lang]}</T>
        </View>
        </View>
      </ScrollView>
      <View style={[s.bar, { paddingTop: inset.top + 8 }]}>
        <T lang={lang} size={21} bold color="#fff" style={lang === 'en' && { fontFamily: font.head }}>{G.climb[lang]}</T>
        <Text style={s.height}>{game.height.toLocaleString('en')} m</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" style={s.x}><Svg width={18} height={18} viewBox="0 0 18 18"><Path d="M3 3l12 12M15 3L3 15" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></Svg></Pressable>
      </View>
    </View>
  );
}

const show = (r: { h: number; m: number }) => `${r.h % 12 || 12}:${String(r.m).padStart(2, '0')} ${r.h < 12 ? 'am' : 'pm'}`;
function Reminder({ game, lang, onRemind, startOpen }: { game: Game; lang: Lang; onRemind: ClimbProps['onRemind']; startOpen: boolean }) {
  const [edit, setEdit] = useState(startOpen), [at, setAt] = useState(game.remind ?? { h: 23, m: 0 }), [bad, setBad] = useState(false);
  const row = lang === 'ur' ? 'row-reverse' as const : 'row' as const;
  const set = async (r: Game['remind']) => { const ok = await onRemind(r); setBad(!ok); if (ok) setEdit(false); };
  const bump = (dh: number, dm: number) => setAt(a => { const x = (a.h * 60 + a.m + dh * 60 + dm + 1440) % 1440; return { h: Math.floor(x / 60), m: x % 60 }; });
  if (!edit) return <Pressable style={[s.remind, { flexDirection: row }]} accessibilityRole="button" onPress={() => setEdit(true)}>
    <T lang={lang} size={16} bold color="#fff">{game.remind ? G.remindOn[lang] : G.remind[lang]}</T><Text style={s.time}>{show(game.remind ?? { h: 23, m: 0 }) + (game.remind ? '' : '?')}</Text></Pressable>;
  const step = (label: string, up: () => void, down: () => void) => <View style={{ flex: 1, gap: 4, alignItems: 'center' }}><T lang={lang} size={14} color="#ffffffc0">{label}</T>
    <View style={{ flexDirection: 'row', gap: 8 }}>{([['−', down], ['+', up]] as const).map(([c, fn]) => <Pressable key={c} onPress={fn} accessibilityRole="button" accessibilityLabel={`${label} ${c}`} style={s.step}><Text style={s.stepT}>{c}</Text></Pressable>)}</View></View>;
  return (
    <View style={[s.remind, { gap: 14, alignItems: 'stretch', flexDirection: 'column' }]}>
      <Text style={[s.time, { fontSize: 44, lineHeight: 52, textAlign: 'center' }]} accessibilityLiveRegion="polite">{show(at)}</Text>
      <View style={{ flexDirection: 'row' }}>{step(G.hour[lang], () => bump(1, 0), () => bump(-1, 0))}{step(G.minute[lang], () => bump(0, 5), () => bump(0, -5))}</View>
      {bad && <T lang={lang} size={15} color="#ffd9a0">{G.noPerm[lang]}</T>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {game.remind && <Pressable style={[s.btn, { flex: 1, backgroundColor: '#ffffff26' }]} accessibilityRole="button" onPress={() => set(null)}><T lang={lang} bold color="#fff">{G.off[lang]}</T></Pressable>}
        <Pressable style={[s.btn, { flex: 1 }]} accessibilityRole="button" onPress={() => set(at)}><T lang={lang} bold>{game.remind ? (lang === 'en' ? 'Save' : 'محفوظ کریں') : G.setIt[lang]}</T></Pressable>
      </View>
    </View>);
}

const s = StyleSheet.create({
  top: { position: 'absolute', left: 20, right: 20, gap: 2 },
  arrow: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: '#0b111b99', alignItems: 'center', justifyContent: 'center' },
  chev: { width: 12, height: 12, borderRightWidth: 3, borderBottomWidth: 3, borderColor: '#fff' },
  clues: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#ffffff1a', borderRadius: 20, paddingVertical: 10 },
  clue: { color: '#fff', fontFamily: font.head, fontSize: 21, lineHeight: 27 },
  btn: { minHeight: 54, borderRadius: 27, backgroundColor: '#f2b632', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  big: { color: '#fff', fontFamily: font.big, fontSize: 48, lineHeight: 56 },
  gain: { color: '#f2b632', fontFamily: font.big, fontSize: 30, lineHeight: 36 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  remind: { backgroundColor: '#ffffff1f', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 14, justifyContent: 'space-between', alignItems: 'center' },
  time: { color: '#f2b632', fontFamily: font.head, fontSize: 21, lineHeight: 28 },
  step: { width: 60, height: 48, borderRadius: 16, backgroundColor: '#ffffff26', alignItems: 'center', justifyContent: 'center' },
  stepT: { color: '#fff', fontFamily: font.strong, fontSize: 24, lineHeight: 30 },
  peak: { position: 'absolute' },
  metres: { color: '#ffffffc0', fontFamily: font.text, fontSize: 13 },
  me: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 3, borderColor: '#f2b632' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#17305c' },
  height: { flex: 1, color: '#f2b632', fontFamily: font.head, fontSize: 21, lineHeight: 28 },
  x: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
});
