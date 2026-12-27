import React, { memo, useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { BLADES, FUR, KID } from './art';
import { native } from './Scene';
import type { Mood } from './weather';

/** The markhor and how he moves. Bump `poke` to make him jump, `lean` (-1..1) tilts him while time is dragged. */
export const Kid = memo(function Kid({ mood, size, poke, lean, still }: { mood: Mood; size: number; poke: number; lean: Animated.Value; still: boolean }) {
  const idle = useRef(new Animated.Value(0)).current, spin = useRef(new Animated.Value(0)).current;
  const jump = useRef(new Animated.Value(0)).current, blink = useRef(new Animated.Value(0)).current;
  const swap = useRef(new Animated.Value(1)).current;
  const w = (size * 360) / 412, u = size / 412;

  useEffect(() => {
    swap.setValue(0.86);
    Animated.spring(swap, { toValue: 1, friction: 5, tension: 120, useNativeDriver: native }).start();
    idle.setValue(0);
    if (still) return;
    const half = mood === 'cold' ? 90 : mood === 'rain' ? 480 : mood === 'heat' ? 1900 : 1500;
    const go = (toValue: number) => Animated.timing(idle, { toValue, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    const loops = [Animated.loop(Animated.sequence([go(1), go(0)]))];
    if (mood === 'heat') { spin.setValue(0); loops.push(Animated.loop(Animated.timing(spin, { toValue: 1, duration: 750, easing: Easing.linear, useNativeDriver: native }))); }
    if (mood !== 'rain' && mood !== 'heat') loops.push(Animated.loop(Animated.sequence([
      Animated.delay(3400), Animated.timing(blink, { toValue: 1, duration: 1, useNativeDriver: native }),
      Animated.delay(130), Animated.timing(blink, { toValue: 0, duration: 1, useNativeDriver: native })])));
    loops.forEach(l => l.start());
    return () => { loops.forEach(l => l.stop()); blink.setValue(0); };
  }, [mood, still, idle, spin, blink, swap]);

  useEffect(() => {
    if (!poke || still) return;
    jump.setValue(0);
    Animated.sequence([
      Animated.timing(jump, { toValue: 1, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.spring(jump, { toValue: 0, friction: 4, useNativeDriver: native })]).start();
  }, [poke, still, jump]);

  const to = (a: number, b: number) => idle.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const move = mood === 'cold' ? { translateX: to(-1.2, 1.2) } : mood === 'rain' ? { translateY: to(0, -size * 0.035) } : { scaleY: mood === 'heat' ? to(1, 0.95) : to(1, 1.016) };
  return (
    <Animated.View style={{ width: w, height: size, transformOrigin: '50% 97%', transform: [
      { translateY: jump.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.09] }) },
      { rotate: lean.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'], extrapolate: 'clamp' }) },
      { scale: swap }, move as any] }}>
      <SvgXml xml={KID[mood]} width={w} height={size} />
      {mood === 'heat' && <Animated.View style={{ position: 'absolute', left: 6 * u, top: 202 * u, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}><SvgXml xml={BLADES} width={80 * u} height={80 * u} /></Animated.View>}
      {mood !== 'heat' && mood !== 'rain' && <Animated.View style={{ position: 'absolute', opacity: blink }}>
        {[150, 210].map(x => <View key={x} style={{ position: 'absolute', left: (x - 18) * u, top: 160 * u, width: 36 * u, height: 40 * u, borderRadius: 18 * u, backgroundColor: FUR, justifyContent: 'center', alignItems: 'center' }}><View style={{ width: 24 * u, height: 5 * u, borderRadius: 3 * u, backgroundColor: '#3a2418' }} /></View>)}
      </Animated.View>}
    </Animated.View>
  );
});
