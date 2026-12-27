import React, { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Image } from 'react-native';
import { KID, MOODS, RATIO } from './kidImages';
import { native } from './Scene';
import type { Mood } from './weather';

/** The markhor and how he moves. Bump `poke` to make him jump, `lean` (-1..1) tilts him while time is dragged. */
export const Kid = memo(function Kid({ mood, size, poke, lean, still }: { mood: Mood; size: number; poke: number; lean?: Animated.Value; still: boolean }) {
  const idle = useRef(new Animated.Value(0)).current, jump = useRef(new Animated.Value(0)).current;
  const swap = useRef(new Animated.Value(1)).current, flat = useRef(new Animated.Value(0)).current;
  const w = size * RATIO;

  useEffect(() => {
    idle.setValue(0);
    if (still) return;
    swap.setValue(0.88);
    Animated.spring(swap, { toValue: 1, friction: 5, tension: 120, useNativeDriver: native }).start();
    const half = mood === 'cold' ? 90 : mood === 'rain' ? 480 : mood === 'heat' ? 1900 : mood === 'storm' ? 700 : 1500;
    const go = (toValue: number) => Animated.timing(idle, { toValue, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    const loop = Animated.loop(Animated.sequence([go(1), go(0)]));
    loop.start();
    return () => loop.stop();
  }, [mood, still, idle, swap]);

  useEffect(() => {
    if (!poke || still) return;
    jump.setValue(0);
    Animated.sequence([
      Animated.timing(jump, { toValue: 1, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.spring(jump, { toValue: 0, friction: 4, useNativeDriver: native })]).start();
  }, [poke, still, jump]);

  const to = (a: number, b: number) => idle.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const move = mood === 'cold' ? { translateX: to(-1.2, 1.2) } : mood === 'rain' ? { translateY: to(0, -size * 0.03) }
    : mood === 'storm' ? { rotate: idle.interpolate({ inputRange: [0, 1], outputRange: ['-1.4deg', '1.4deg'] }) } : { scaleY: mood === 'heat' ? to(1, 0.955) : to(1, 1.014) };
  return (
    <Animated.View style={{ width: w, height: size, transformOrigin: '50% 98%', transform: [
      { translateY: jump.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.09] }) },
      { rotate: (lean ?? flat).interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'], extrapolate: 'clamp' }) },
      { scale: swap }, move as any] }}>
      {/* All six stay loaded, so changing the hour never flashes an empty frame. */}
      {MOODS.map(m => <Image key={m} source={KID[m]} fadeDuration={0} style={{ position: 'absolute', width: w, height: size, opacity: m === mood ? 1 : 0 }} />)}
    </Animated.View>
  );
});
