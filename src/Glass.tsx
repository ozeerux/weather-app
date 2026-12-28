import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';
import { native } from './Scene';

type Stroke = { id: number; d: string; at: number };
type Props = { on: boolean; w: number; h: number; tint: string; hole: { y: number; r: number }; onTap: (x: number, y: number) => void; onFinger: (at: { x: number; y: number } | null) => void; onWiped: () => void };
const FOG_BACK_MS = 16000;
const DROPS = Array.from({ length: 26 }, (_, i) => ({ x: (i * 71 + 23) % 100, y: 34 + (i * 43 + 11) % 62, r: 1.5 + (i % 4) * 1.1 }));

/** Fogged glass over the scene. A finger wipes it clear, and it slowly fogs up again. Short touches count as taps on the markhor. */
export const Glass = memo(function Glass({ on, w, h, tint, hole, onTap, onFinger, onWiped }: Props) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const fade = useRef(new Animated.Value(0)).current;
  const live = useRef({ on, onTap, onFinger, onWiped, last: { x: 0, y: 0 }, moved: 0, told: false });
  Object.assign(live.current, { on, onTap, onFinger, onWiped });

  useEffect(() => {
    Animated.timing(fade, { toValue: on ? 1 : 0, duration: 700, useNativeDriver: native }).start();
    if (!on) { setStrokes([]); live.current.told = false; }
  }, [on, fade]);
  useEffect(() => {
    if (!strokes.length) return;
    const timer = setTimeout(() => setStrokes(s => s.filter(x => Date.now() - x.at < FOG_BACK_MS)), FOG_BACK_MS / 4);
    return () => clearTimeout(timer);
  }, [strokes]);

  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: e => {
      const { locationX: x, locationY: y } = e.nativeEvent, l = live.current;
      l.last = { x, y }; l.moved = 0; l.onFinger({ x, y });
      if (l.on) setStrokes(s => [...s.slice(-14), { id: Date.now(), at: Date.now(), d: `M${x.toFixed(0)} ${y.toFixed(0)}l0.1 0` }]);
    },
    onPanResponderMove: (_, g) => {
      const l = live.current;
      // Work from the gesture distance: locationX jumps when the finger crosses a child view.
      const step = Math.hypot(g.dx, g.dy) - l.moved;
      if (Math.abs(step) < 5) return;
      l.moved = Math.hypot(g.dx, g.dy);
      const x = l.last.x + g.dx, y = l.last.y + g.dy;
      l.onFinger({ x, y });
      if (!l.on) return;
      setStrokes(s => s.length ? [...s.slice(0, -1), { ...s[s.length - 1], at: Date.now(), d: s[s.length - 1].d + `L${x.toFixed(0)} ${y.toFixed(0)}` }] : s);
    },
    onPanResponderRelease: (_, g) => {
      const l = live.current, far = Math.hypot(g.dx, g.dy);
      l.onFinger(null);
      if (far < 8 && g.numberActiveTouches <= 1) l.onTap(l.last.x, l.last.y);
      else if (l.on && !l.told) { l.told = true; l.onWiped(); }
    },
    onPanResponderTerminate: () => live.current.onFinger(null),
  }), []);

  return (
    <Animated.View {...pan.panHandlers} style={[StyleSheet.absoluteFill, { height: h }]}
      accessible accessibilityRole="button" accessibilityLabel="The markhor. Tap for another line." accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={() => onTap(-1, -1)}>
      <Animated.View pointerEvents="none" style={{ opacity: fade }}>
        {on && <Svg width={w} height={h}>
          <Defs><LinearGradient id="clear" x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor="#000" /><Stop offset={hole.y / h} stopColor="#000" /><Stop offset={Math.min(0.95, (hole.y + hole.r * 1.5) / h)} stopColor="#fff" /><Stop offset="1" stopColor="#fff" /></LinearGradient><Mask id="wipe" x="0" y="0" width={w} height={h} maskUnits="userSpaceOnUse">
            <Rect width={w} height={h} fill="url(#clear)" />
            {/* The glass is clear at the top, so the city and temperature are always readable. */}
            {strokes.map(s => <Path key={s.id} d={s.d} stroke="#000" strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
          </Mask></Defs>
          <Rect width={w} height={h} fill={tint} opacity={0.72} mask="url(#wipe)" />
          {DROPS.map((d, i) => <Circle key={i} cx={(d.x / 100) * w} cy={(d.y / 100) * h} r={d.r} fill="#fff" opacity={0.42} />)}
        </Svg>}
      </Animated.View>
    </Animated.View>
  );
});
