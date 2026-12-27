import React, { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Day, Mood } from './weather';
import { mix, Pal } from './palette';

export const native = Platform.OS !== 'web';
const CLOUD = 'M12 40a16 16 0 0 1 4-31 26 26 0 0 1 48-3 19 19 0 0 1 22 34z';
const STARS = Array.from({ length: 40 }, (_, i) => ({ x: (i * 97 + 13) % 390, y: (i * 61 + 9) % 330, r: i % 4 ? 1.1 : 1.9, o: i % 3 ? 0.55 : 0.95 }));
const TREES = [[22, 402], [52, 394], [348, 378], [374, 372]];

type Props = { mood: Mood; day: Day; t: number; pal: Pal; snowing: boolean; cloudy: boolean; w: number; h: number; ground: number };
/** Sky, sun or moon on its arc, hills or old-city rooftops. `ground` is the y (px) where the character stands. */
export const Scene = memo(function Scene({ mood, day, t, pal, cloudy, w, h, ground }: Props) {
  const u = w / 390, vh = h / u, g = ground / u, city = mood === 'heat' || mood === 'smog' || mood === 'storm';
  const wet = mood === 'rain' || mood === 'storm';
  const isDay = t >= day.sunrise && t <= day.sunset;
  const span = 24 - day.sunset + day.sunrise;
  const k = isDay ? (t - day.sunrise) / (day.sunset - day.sunrise) : ((t > day.sunset ? t - day.sunset : t + 24 - day.sunset)) / span;
  const sx = 30 + k * 330, sy = g - 90 - Math.sin(k * Math.PI) * Math.max(60, g - 310);
  // Overcast clouds stay darker than the white header text that sits on them.
  const heavy = mix(pal.top, pal.bottom, 0.38), cloud = mix(pal.bottom, pal.light > 0.5 ? '#ffffff' : pal.top, 0.6);
  const lit = pal.light < 0.5 && mood !== 'storm';
  return (
    <Svg width={w} height={h} viewBox={`0 0 390 ${vh}`}>
      <Defs><LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={pal.top} /><Stop offset="1" stopColor={pal.bottom} /></LinearGradient></Defs>
      <Rect width={390} height={g} fill="url(#sky)" />
      {!wet && mood !== 'smog' && !cloudy && pal.light < 0.6 && <G opacity={1 - pal.light / 0.6}>{STARS.map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}</G>}
      {!wet && (isDay
        ? <G opacity={mood === 'smog' ? 0.7 : 1}><Circle cx={sx} cy={sy} r={mood === 'heat' ? 74 : 48} fill="#fff" opacity={0.18} /><Circle cx={sx} cy={sy} r={mood === 'heat' ? 52 : 31} fill={mood === 'smog' ? '#ef9a50' : '#ffe48a'} /></G>
        : <G opacity={mood === 'smog' ? 0.4 : 1}><Circle cx={sx} cy={sy} r={24} fill="#fff3cf" /><Circle cx={sx - 7} cy={sy - 5} r={4} fill="#e6d5a6" /><Circle cx={sx + 8} cy={sy + 6} r={6} fill="#e6d5a6" /></G>)}
      {(cloudy || wet) && [[-20, 40, 1.7], [215, 10, 2], [90, 105, 1.4], [270, 150, 1.5], [-30, 180, 1.4]].map(([x, y, s], i) => <Path key={i} d={CLOUD} transform={`translate(${x} ${y}) scale(${s})`} fill={heavy} opacity={0.8} />)}
      {!cloudy && !wet && mood !== 'smog' && mood !== 'heat' && [[-10, g - 310, 1.1], [290, g - 270, 1.2]].map(([x, y, s], i) => <Path key={i} d={CLOUD} transform={`translate(${x} ${y}) scale(${s})`} fill={cloud} opacity={0.75} />)}
      <G transform={`translate(0 ${g - 478})`}>
        <Path d="M-5 372L50 292l30 38 56-98 50 78 32-36 62 80 40-56 80 90v180H-5z" fill={pal.far} />
        {!city && <Path d="M136 232l25 39-15-7-10 13-11-13-10 6zM50 292l14 18-9-3-8 9-9-6zM320 298l16 18-9-2-7 9-10-10z" fill="#fff" opacity={0.35 + pal.light * 0.5} />}
        {city ? <G>
          <Path d="M0 396v-50h38v-24h34v36h28v-24h18v-78q0-13 8-22 8 9 8 22v80h38v28h54v-38h32v-26q0-26 28-38 28 12 28 38v36h28v-20h48v80z" fill={pal.mid} />
          <Path d="M0 388h390v300H0z" fill={pal.mid} />
          {lit && <G fill="#ffd777" opacity={0.75}><Path d="M12 358h10v15H12zM48 336h10v15H48zM80 368h10v14H80zM152 350h10v15h-10zM240 344h10v15h-10zM362 338h10v15h-10z" /></G>}
        </G> : <G>
          <Path d="M0 412q88-60 195-24t195-24v320H0z" fill={pal.mid} />
          {TREES.map(([x, y], i) => <Path key={i} d={`M${x} ${y - 62}l17 62h-34z`} fill={mood === 'cold' ? mix(pal.mid, '#1f4a55', 0.7) : pal.ground} />)}
        </G>}
        <Path d="M0 462q195-46 390 0v500H0z" fill={pal.ground} />
        <Ellipse cx={195} cy={474} rx={105} ry={9} fill="#000" opacity={0.18} />
        {mood === 'rain' && <G fill={pal.bottom} opacity={0.75}><Ellipse cx={320} cy={466} rx={48} ry={7} /><Ellipse cx={58} cy={462} rx={40} ry={6} /></G>}
        {mood === 'smog' && <G fill={pal.bottom} opacity={0.42}><Rect x={-30} y={280} width={290} height={26} rx={13} /><Rect x={130} y={330} width={320} height={30} rx={15} /><Rect x={-40} y={390} width={260} height={26} rx={13} /></G>}
      </G>
    </Svg>
  );
});

/** Rain or snow. Native-driven, so it stays smooth while the rest of the screen works. */
export const Weather = memo(function Weather({ kind, w, h, still }: { kind: 'rain' | 'storm' | 'snow' | null; w: number; h: number; still: boolean }) {
  const loops = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (!kind || still) return;
    const run = loops.map((v, i) => {
      v.setValue(0);
      return Animated.loop(Animated.timing(v, { toValue: 1, duration: kind === 'snow' ? 7000 + i * 1300 : 900 + i * 130, easing: Easing.linear, useNativeDriver: native }));
    });
    run.forEach(r => r.start());
    return () => run.forEach(r => r.stop());
  }, [kind, still, loops]);
  // Every group is drawn twice, one screen apart, so the loop has no visible seam.
  const drops = useMemo(() => loops.map((_, g) => Array.from({ length: kind === 'snow' ? 9 : 8 }, (_, i) => ({ x: ((i * 4 + g) * 53 + g * 17) % 100, y: ((i * 4 + g) * 37) % 100, s: 2 + ((i + g) % 3) }))), [kind, loops]);
  if (!kind) return null;
  const drift = kind === 'storm' ? -w * 0.22 : kind === 'rain' ? -w * 0.07 : 14;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', height: h }]}>
      {loops.map((v, g) => (
        <Animated.View key={g} style={[StyleSheet.absoluteFill, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, h] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, drift] }) }] }]}>
          {[0, 1].map(c => drops[g].map((d, i) => {
            const top = (d.y / 100) * h - c * h, left = (d.x / 100) * w * 1.15 - c * drift;
            return kind === 'snow'
              ? <View key={c + '-' + i} style={{ position: 'absolute', top, left, width: d.s * 2, height: d.s * 2, borderRadius: d.s, backgroundColor: '#fff', opacity: 0.9 }} />
              : <View key={c + '-' + i} style={{ position: 'absolute', top, left, width: 2, height: 20, borderRadius: 2, backgroundColor: '#e8f5fb', opacity: 0.6, transform: [{ rotate: kind === 'storm' ? '16deg' : '6deg' }] }} />;
          }))}
        </Animated.View>
      ))}
    </View>
  );
});
