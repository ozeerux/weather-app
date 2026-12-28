import React, { memo, useMemo, useRef } from 'react';
import { Image, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { FACE, MOODS } from './kidImages';
import { hourName, Lang, UI } from './copy';
import { Day, isWet, isSnow, Mood, tempAt } from './weather';
import { font } from './ui';

type Props = { day: Day; t: number; mood: Mood; w: number; lang: Lang; isNow: boolean; onDrag: (t: number, vx: number) => void; onEnd: () => void };
const H = 92, TOP = 34, BOT = 62, MAX = 23;

/** Drag his face through the day: the line is temperature, the bars are rain. */
export const Timeline = memo(function Timeline({ day, t, mood, w, lang, isNow, onDrag, onEnd }: Props) {
  const min = Math.min(...day.hours.map(h => h.temp)), max = Math.max(...day.hours.map(h => h.temp));
  const x = (h: number) => 30 + (h / MAX) * (w - 60);
  const y = (h: number) => BOT - ((tempAt(day, h) - min) / Math.max(4, max - min)) * (BOT - TOP);
  const line = useMemo(() => {
    const p = day.hours.map((_, i) => [x(i), y(i)]);
    return p.slice(1).reduce((d, [px, py], i) => { const [ax, ay] = p[i], m = (ax + px) / 2; return d + `C${m} ${ay} ${m} ${py} ${px} ${py}`; }, `M${p[0][0]} ${p[0][1]}`);
  }, [day, w]);
  const cb = useRef({ onDrag, onEnd, w }); cb.current = { onDrag, onEnd, w };
  const pan = useMemo(() => {
    const at = (px: number, vx: number) => cb.current.onDrag(Math.max(0, Math.min(MAX, ((px - 30) / (cb.current.w - 60)) * MAX)), vx);
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => at(e.nativeEvent.pageX, 0), onPanResponderMove: (_, g) => at(g.moveX, g.vx),
      onPanResponderRelease: () => cb.current.onEnd(), onPanResponderTerminate: () => cb.current.onEnd(),
    });
  }, []);
  const label = isNow ? UI.now[lang] : hourName(t, lang), hx = x(t), lw = 110;
  return (
    <View {...pan.panHandlers} style={{ width: w, height: H + 22 }}
      accessible accessibilityRole="adjustable" accessibilityLabel="Time of day" accessibilityValue={{ text: `${label}, ${Math.round(tempAt(day, t))}°` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => { onDrag(Math.max(0, Math.min(MAX, Math.round(t) + (e.nativeEvent.actionName === 'increment' ? 1 : -1))), 0); onEnd(); }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={w} height={H}>
          {day.hours.map((h, i) => { const wet = isWet(h) || isSnow(h), bh = wet ? 5 + Math.min(20, h.rain * 7) : 2; return <Rect key={i} x={x(i) - 3.5} y={90 - bh} width={7} height={bh} rx={2} fill={wet ? '#7cc8f0' : '#fff'} opacity={wet ? (Math.abs(i - t) < 0.6 ? 1 : 0.75) : 0.22} />; })}
          <Path d={line} stroke="#fff" strokeOpacity={0.38} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d={line} stroke="#f2b632" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={`${pathShare(day, t, x, y)} 9999`} />
        </Svg>
        {[6, 12, 18].map(h => <Text key={h} style={[styles.tick, { left: x(h) - 40 }, lang === 'ur' && styles.tickUr]}>{hourName(h, lang)}</Text>)}
        <Text style={[styles.time, { left: Math.max(0, Math.min(w - lw, hx - lw / 2)), top: y(t) - 45, width: lw }, lang === 'ur' && styles.timeUr]}>{label}</Text>
        <View style={{ position: 'absolute', left: hx - 23, top: y(t) - 25, width: 46, height: 46, borderRadius: 23, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{MOODS.map(m => <Image key={m} source={FACE[m]} fadeDuration={0} style={{ position: 'absolute', left: 2, top: 2, width: 42, height: 42, opacity: m === mood ? 1 : 0 }} />)}</View>
      </View>
    </View>
  );
});
/** Length of the curve up to t, close enough for a dash to end under the handle. */
function pathShare(day: Day, t: number, x: (h: number) => number, y: (h: number) => number) {
  let len = 0;
  for (let i = 0; i < Math.floor(t); i++) len += Math.hypot(x(i + 1) - x(i), y(i + 1) - y(i));
  return len + Math.hypot(x(t) - x(Math.floor(t)), y(t) - y(Math.floor(t)));
}
const styles = StyleSheet.create({
  tick: { position: 'absolute', top: H + 3, width: 80, textAlign: 'center', color: '#ffffffb8', fontFamily: font.text, fontSize: 13 },
  tickUr: { fontFamily: font.ur, fontSize: 11, lineHeight: 22, top: H - 1 },
  time: { position: 'absolute', textAlign: 'center', color: '#fff', fontFamily: font.strong, fontSize: 14 },
  timeUr: { fontFamily: font.ur, fontSize: 12, lineHeight: 26, marginTop: -6 },
});
