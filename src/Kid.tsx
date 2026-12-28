import React, { forwardRef, memo, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Animated, Easing, Image, View } from 'react-native';
import { MOODS, RATIO } from './kidImages';
import type { Spot } from './game';
import { IRIS, Part, RIG } from './rig';
import { native } from './Scene';
import type { Mood } from './weather';

export type KidHandle = {
  /** Eyes and head turn towards a point, given in px from his own top left corner. null lets him look around again. */
  look: (at: { x: number; y: number } | null) => void;
  /** A touch on him. Returns the spot that was hit, if it is one he reacts to. */
  touch: (x: number, y: number) => Spot | null;
  walk: (vx: number) => void;
  stop: () => void;
  talk: () => void;
  cheer: () => void;
};
type Props = { mood: Mood; size: number; lean?: Animated.Value; still: boolean; only?: boolean; bored?: boolean };

const V = (n = 0) => new Animated.Value(n);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const EYES = [[282, 403], [453, 403]], OPEN: Mood[] = ['pleasant', 'smog', 'cold', 'storm'];

export const Kid = memo(forwardRef<KidHandle, Props>(function Kid({ mood, size, lean, still, only, bored }, ref) {
  const u = size / 968, w = size * RATIO;
  const v = useRef({ breath: V(), head: V(), nod: V(), gx: V(), gy: V(), earL: V(), earR: V(), armL: V(), armR: V(), lift: V(), sway: V(), step: V(), walking: V(), hop: V(), jig: V(), half: V(), shut: V(), talk: V(), swap: V(1), flat: V() }).current;
  const s = useRef({ held: false, busy: 0, mood, still, base: 0, timers: new Set<ReturnType<typeof setTimeout>>(), stepLoop: null as Animated.CompositeAnimation | null }).current;
  s.mood = mood; s.still = still; s.base = bored ? 1 : 0;

  const act = useMemo(() => {
    const t = (x: Animated.Value, toValue: number, duration: number, easing = Easing.inOut(Easing.quad)) => Animated.timing(x, { toValue, duration, easing, useNativeDriver: native });
    const sp = (x: Animated.Value, toValue: number, friction = 6, tension = 60) => Animated.spring(x, { toValue, friction, tension, useNativeDriver: native });
    const later = (ms: number, f: () => void) => { const id = setTimeout(() => { s.timers.delete(id); f(); }, ms); s.timers.add(id); };
    const set = (x: Animated.Value, n: number) => x.setValue(n);
    const seq = (...a: Animated.CompositeAnimation[]) => Animated.sequence(a).start();
    /** Real eyelid frames: half closed, closed, half closed, open. */
    const blink = (hold = 70) => {
      if (s.mood === 'rain') { set(v.shut, 1); later(700 + hold, () => set(v.shut, 0)); return; } // his eyes are already smiling shut, so he peeks instead
      set(v.half, 1); later(45, () => { set(v.shut, 1); later(hold, () => { set(v.shut, 0); later(50, () => set(v.half, s.base)); }); });
    };
    const gaze = (x: number, y: number, turn = x * 5) => {
      sp(v.gx, x, 7, 90).start(); sp(v.gy, y, 7, 90).start();
      sp(v.head, s.mood === 'rain' ? turn * 0.5 : turn, 6, 30).start(); sp(v.nod, y, 7, 30).start();
    };
    const flick = (e: Animated.Value) => seq(t(e, 1, 70), t(e, -0.35, 90), t(e, 0.7, 80), sp(e, 0, 4, 90));
    const talk = (n = 6) => { for (let i = 0; i < n; i++) later(i * 150, () => set(v.talk, i % 2 ? 0 : 1)); later(n * 150, () => set(v.talk, 0)); seq(t(v.nod, -0.6, 160), t(v.nod, 0.5, 200), t(v.nod, -0.4, 200), sp(v.nod, 0)); };
    const hop = (h = 1) => seq(t(v.hop, -0.18 * h, 90), t(v.hop, h, 170, Easing.out(Easing.quad)), sp(v.hop, 0, 4, 90));
    const jiggle = () => seq(...[1, -1, 0.8, -0.8, 0.5, 0].map(x => t(v.jig, x, 60)));
    /** The thing each outfit is made for. */
    const trick = () => {
      const m = s.mood;
      if (m === 'pleasant') { seq(t(v.armL, 0.7, 320), t(v.armL, -1, 130, Easing.in(Easing.quad)), sp(v.armL, 0, 4, 50)); gaze(-0.8, 0.2); later(900, () => wave()); }
      else if (m === 'rain') { hop(0.7); wave(); }
      else if (m === 'cold') { seq(t(v.lift, 1, 520), Animated.delay(850), t(v.lift, 0, 520)); later(480, () => set(v.shut, 1)); later(1300, () => { set(v.shut, 0); talk(3); }); gaze(0, 0.7, 0); }
      else if (m === 'heat') { seq(t(v.armL, 1, 600), Animated.delay(700), t(v.armL, 0, 600)); later(500, () => set(v.shut, 1)); later(1400, () => set(v.shut, 0)); seq(t(v.armR, 1, 260), t(v.armR, -1, 260), t(v.armR, 1, 260), sp(v.armR, 0)); }
      else if (m === 'smog') { seq(t(v.armL, 1, 90), t(v.armL, 0, 110), t(v.armL, 1, 90), sp(v.armL, 0)); seq(t(v.armR, 1, 90), t(v.armR, 0, 110), t(v.armR, 1, 90), sp(v.armR, 0)); seq(t(v.nod, 1, 90), t(v.nod, -0.3, 120), t(v.nod, 1, 90), sp(v.nod, 0)); blink(260); }
      else { gaze(1, 0.9); seq(t(v.armL, 1, 240), t(v.armL, 0.2, 200), t(v.armL, 1, 200), sp(v.armL, 0)); later(700, () => gaze(-1, -0.4)); }
    };
    const wave = () => { if (s.mood === 'pleasant' || s.mood === 'rain') seq(t(v.armR, 1, 330, Easing.out(Easing.back(1.4))), t(v.armR, 0.82, 170), t(v.armR, 1, 170), t(v.armR, 0.82, 170), t(v.armR, 1, 170), t(v.armR, 0, 380)); else trick(); };
    /** What he does when nobody is touching him. */
    const idle = () => later(rnd(800, 2000), () => {
      if (!s.held && !s.still && Date.now() > s.busy) {
        const r = Math.random();
        if (r < 0.18) blink(); else if (r < 0.46) { gaze(rnd(-1, 1), rnd(-0.6, 0.7)); later(rnd(900, 1700), () => !s.held && gaze(0, 0)); }
        else if (r < 0.58) flick(Math.random() < 0.5 ? v.earL : v.earR); else if (r < 0.64) { blink(); later(260, () => blink()); }
        else if (r < 0.76) { gaze(0, 0, rnd(-1, 1) > 0 ? 6 : -6); later(1400, () => !s.held && gaze(0, 0)); } else trick();
      }
      idle();
    });
    return { t, sp, later, set, blink, gaze, flick, talk, hop, jiggle, trick, wave, idle };
  }, [s, v]);

  useEffect(() => {
    const { t, sp } = act;
    [v.half, v.shut, v.talk, v.lift, v.armL, v.armR].forEach(x => { x.stopAnimation(); x.setValue(0); });
    v.half.setValue(bored ? 1 : 0);
    if (still) return;
    v.swap.setValue(0.9); sp(v.swap, 1, 5, 120).start();
    const half = mood === 'cold' ? 85 : mood === 'heat' ? 1100 : 1500, breath = Animated.loop(Animated.sequence([t(v.breath, 1, half), t(v.breath, 0, half)]));
    const wind = mood === 'storm' ? 420 : 1700, sway = Animated.loop(Animated.sequence([t(v.sway, 1, wind), t(v.sway, -1, wind * 2), t(v.sway, 0, wind)]));
    breath.start(); sway.start();
    if (!bored) act.later(420, () => { if (!s.held && s.mood === mood && Date.now() > s.busy) act.trick(); });
    return () => { breath.stop(); sway.stop(); };
  }, [mood, bored, still, act, s, v]);
  useEffect(() => { if (still) return; act.idle(); return () => { s.timers.forEach(clearTimeout); s.timers.clear(); }; }, [still, act, s]);

  useImperativeHandle(ref, () => ({
    look: at => {
      s.held = !!at;
      if (at) v.half.setValue(0); // bored or not, a finger wakes him up
      if (still) return;
      if (!at) { act.later(500, () => !s.held && act.gaze(0, 0)); return; }
      const dx = at.x / u - 368, dy = at.y / u - 403, d = Math.max(260, Math.hypot(dx, dy));
      act.gaze(dx / d, dy / d);
    },
    touch: (x, y) => {
      const X = x / u, Y = y / u;
      s.busy = Date.now() + 1400;
      const spot: Spot | null = Y > 860 ? 'feet' : Y > 610 && X > 170 && X < 570 ? 'belly' : Math.hypot(X - 368, Y - 465) < 62 ? 'nose' : Y > 280 && Y < 470 && (X < 235 || X > 500) ? 'ears' : Y < 285 && X > 180 && X < 560 ? 'horns' : null;
      if (still) return spot;
      if (spot === 'feet') { act.t(v.walking, 1, 80).start(); stepOn(300); act.later(1300, stepOff); }
      else if (spot === 'belly') { act.jiggle(); act.blink(650); act.talk(4); if (s.mood === 'pleasant' || s.mood === 'rain') act.wave(); }
      else if (spot === 'nose') { act.gaze(0, 1, 0); act.later(120, () => act.blink(320)); act.hop(0.5); }
      else if (spot === 'ears') { act.flick(X < 368 ? v.earL : v.earR); act.gaze(X < 368 ? -1 : 1, -0.2); act.later(900, () => act.gaze(0, 0)); }
      else if (spot === 'horns') { act.gaze(0, -1, 0); act.jiggle(); act.flick(v.earL); act.flick(v.earR); act.later(900, () => act.gaze(0, 0)); }
      else { act.hop(); act.trick(); }
      return spot;
    },
    walk: vx => {
      if (still) return;
      s.held = true; act.gaze(Math.max(-1, Math.min(1, vx * 2)), 0.75); act.t(v.walking, 1, 120).start(); stepOn(420);
    },
    stop: () => { s.held = false; stepOff(); if (!still) act.later(350, () => !s.held && act.gaze(0, 0)); },
    talk: () => { s.busy = Date.now() + 1200; if (!still) { act.talk(); act.hop(0.45); act.flick(v.earR); } },
    cheer: () => { s.busy = Date.now() + 2200; if (still) return; act.hop(1.2); act.later(480, () => act.hop(0.9)); act.set(v.half, 0); act.set(v.shut, s.mood === 'rain' ? 0 : 1); act.later(1700, () => act.set(v.shut, 0)); act.wave(); act.talk(8); },
  }), [u, still, act]);
  const stepOn = (ms: number) => { if (s.stepLoop) return; v.step.setValue(0); s.stepLoop = Animated.loop(Animated.timing(v.step, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: native })); s.stepLoop.start(); };
  const stepOff = () => { Animated.timing(v.walking, { toValue: 0, duration: 160, useNativeDriver: native }).start(() => { s.stepLoop?.stop(); s.stepLoop = null; }); };

  /* ---------- how the values move the parts ---------- */
  const m = useMemo(() => {
    const deg = (x: any, a: number, lo = -1, hi = 1) => ({ rotate: x.interpolate({ inputRange: [lo, hi], outputRange: [`${a * lo}deg`, `${a * hi}deg`] }) });
    const px = (x: any, k: number) => Animated.multiply(x, k * u);
    const foot = (off: number) => {
      const at = [0, 0.25, 0.5, 0.75, 1], up = off ? [0, 0, 0, 1, 0] : [0, 1, 0, 0, 0], tilt = off ? [0.6, 0, -0.6, 0, 0.6] : [-0.6, 0, 0.6, 0, -0.6];
      return [{ translateY: px(Animated.multiply(v.walking, v.step.interpolate({ inputRange: at, outputRange: up })), -40) }, deg(Animated.multiply(v.walking, v.step.interpolate({ inputRange: at, outputRange: tilt })) as any, 15)];
    };
    // Raising a hand takes the forearm far round; lowering it only a little.
    const raise = (d: number) => ({ rotate: Animated.add(v.armR, Animated.multiply(v.sway, 0.022)).interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${d}deg`] }) });
    const bob = px(Animated.multiply(v.walking, v.step.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 1, 0, 1, 0] })), -15);
    return {
      root: [{ translateY: px(v.hop, -95) }, { translateX: px(v.jig, 9) }, { rotate: (lean ?? v.flat).interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'], extrapolate: 'clamp' }) }, { scale: v.swap }],
      // He shifts his weight while standing, and rocks from foot to foot while walking.
      upper: [{ translateY: bob }, { rotate: Animated.add(Animated.multiply(v.sway, 1.1), Animated.multiply(v.walking, v.step.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, 3, -3, 0] }))).interpolate({ inputRange: [-5, 5], outputRange: ['-5deg', '5deg'] }) }, mood === 'cold' ? { translateX: px(v.breath, 2.6) } : { scaleY: v.breath.interpolate({ inputRange: [0, 1], outputRange: [1, mood === 'heat' ? 0.978 : 1.018] }) }],
      head: [{ translateY: px(v.nod, 7) }, deg(Animated.subtract(v.head, Animated.multiply(v.sway, 0.9)), 1, -7, 7)],
      legL: foot(0), legR: foot(1),
      // Ears drop freely but only lift a little, so the joint never opens.
      earL: [{ rotate: Animated.add(Animated.multiply(v.earL, 1), Animated.multiply(v.sway, 0.12)).interpolate({ inputRange: [-1, 0, 1], outputRange: ['3deg', '0deg', '-13deg'] }) }],
      earR: [{ rotate: Animated.add(Animated.multiply(v.earR, 1), Animated.multiply(v.sway, 0.12)).interpolate({ inputRange: [-1, 0, 1], outputRange: ['-3deg', '0deg', '13deg'] }) }],
      armL: mood === 'pleasant' ? [deg(Animated.add(v.armL, Animated.multiply(v.sway, 0.28)), 10)] : mood === 'heat' ? [{ translateY: px(v.armL, -16) }, deg(v.armL, 4)] : [deg(Animated.add(v.armL, Animated.multiply(v.sway, 0.12)), mood === 'storm' ? -34 : -10)],
      armR: mood === 'pleasant' || mood === 'rain' ? [raise(138)] : mood === 'heat' ? [deg(Animated.add(v.armR, Animated.multiply(v.sway, 0.5)), 7)] : [deg(Animated.add(v.armR, Animated.multiply(v.sway, 0.12)), 10)],
      cup: [{ translateY: px(v.lift, -58) }], tail: [deg(v.sway, 5)], lantern: [deg(v.sway, 4)],
      ix: px(v.gx, 6.5), iy: px(v.gy, 5.5),
    };
  }, [u, mood, lean, v]);

  const layer = (part: Part | undefined, on: boolean, transform?: any, opacity?: any, key?: string) => {
    if (!part) return null;
    const [x, y, pw, ph] = part.r, o = part.p;
    return <Animated.Image key={key} source={part.src} fadeDuration={0} style={[{ position: 'absolute', left: x * u, top: y * u, width: pw * u, height: ph * u },
      o && { transformOrigin: [(o[0] - x) * u, (o[1] - y) * u, 0] as any }, on && transform && { transform }, opacity !== undefined && { opacity }]} />;
  };
  const full = { position: 'absolute' as const, left: 0, top: 0, width: w, height: size };
  return (
    <Animated.View style={{ width: w, height: size, transformOrigin: '50% 98%', transform: still ? undefined : m.root }}>
      {(only ? [mood] : MOODS).map(k => {
        const p = RIG[k], on = k === mood, r = (k === 'storm' ? 22 : 26.5) * u;
        return (
          <View key={k} style={[full, { opacity: on ? 1 : 0 }]}>
            {layer(p.legL, on, m.legL)}{layer(p.legR, on, m.legR)}
            <Animated.View style={[full, { transformOrigin: '50% 90%' }, on && { transform: m.upper }]}>
              {layer(p.tail, on, m.tail)}{layer(p.body, on)}{layer(p.armL, on, m.armL)}{layer(p.armR, on, m.armR)}{layer(p.lantern, on, m.lantern)}
              <Animated.View style={[full, { transformOrigin: [368 * u, 528 * u, 0] as any }, on && { transform: m.head }]}>
                {layer(p.earL, on, m.earL)}{layer(p.earR, on, m.earR)}{layer(p.head, on)}
                {OPEN.includes(k) && EYES.map(([ex, ey]) => (
                  <View key={ex} style={{ position: 'absolute', left: (ex - 30) * u, top: (ey - 32) * u, width: 60 * u, height: 64 * u, borderRadius: 30 * u, overflow: 'hidden' }}>
                    <Animated.Image source={IRIS} fadeDuration={0} style={[{ position: 'absolute', left: 30 * u - r, top: 33 * u - r, width: r * 2, height: r * 2 }, on && { transform: [{ translateX: m.ix }, { translateY: m.iy }] }]} />
                  </View>))}
                {layer(p.half, on, undefined, on ? v.half : 0)}{layer(p.shut ?? p.wide, on, undefined, on ? v.shut : 0)}{layer(p.talk, on, undefined, on ? v.talk : 0)}
              </Animated.View>
              {layer(p.cup, on, m.cup)}
            </Animated.View>
          </View>);
      })}
    </Animated.View>
  );
}));

/** His face close up, filling a strip of the screen. The eyes follow whatever `look` is told. */
export const BigFace = forwardRef<KidHandle, { mood: Mood; width: number; height: number; still: boolean; bored?: boolean }>(function BigFace({ mood, width, height, still, bored }, ref) {
  // On the 760-wide frame the face is about 420 wide and its middle sits near (368, 400).
  const size = (width / 460) * 968, u = size / 968;
  return <View pointerEvents="none" style={{ width, height, overflow: 'hidden' }}><View style={{ position: 'absolute', left: width / 2 - 368 * u, top: height * 0.56 - 415 * u }}><Kid ref={ref} mood={mood} size={size} still={still} bored={bored} only /></View></View>;
});
