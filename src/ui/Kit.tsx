import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, ViewStyle, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, F } from './theme';
import BubbleText from './BubbleText';
import { Castle, Gem, Star } from './Icons';
import { useProgress } from '../store';

/** Design is laid out for a 1180x820 iPad (landscape); this scales it to the real screen. */
export function useScale() {
  const { width, height } = useWindowDimensions();
  return Math.min(width / 1180, height / 820);
}

export const BG = {
  home: require('../../assets/bg/home.jpg'),
  read: require('../../assets/bg/reading.jpg'),
  phonics: require('../../assets/bg/reading.jpg'),
  math: require('../../assets/bg/math.jpg'),
  draw: require('../../assets/bg/draw.jpg'),
  treasure: require('../../assets/bg/treasure.jpg'),
  write: require('../../assets/bg/draw.jpg'),
  spell: require('../../assets/bg/reading.jpg'),
  puzzle: require('../../assets/bg/math.jpg'),
  hunt: require('../../assets/bg/home.jpg'),
  bible: require('../../assets/bg/bible.jpg'),
};

export function Btn3D({ onPress, color, shade, w, h, radius, children, disabled, round, onLongPress, style, hitSlop }: {
  onPress?: () => void; onLongPress?: () => void; color: string; shade: string; w: number; h: number; radius?: number;
  children: React.ReactNode; disabled?: boolean; round?: boolean; style?: ViewStyle; hitSlop?: number;
}) {
  const s = useScale();
  const press = useRef(new Animated.Value(0)).current;
  const depth = Math.max(6, 10 * s);
  const r = round ? 999 : radius ?? 40 * s;
  const to = (v: number) => Animated.timing(press, { toValue: v, duration: 90, useNativeDriver: true }).start();
  return (
    <Pressable
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => { to(1); Haptics.selectionAsync().catch(() => {}); }}
      onPressOut={() => to(0)}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={1800}
      style={[{ width: w, height: h + depth, opacity: disabled ? 0.45 : 1 }, style]}
    >
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h, borderRadius: r, backgroundColor: shade }} />
      <Animated.View style={[styles.btnFace, { height: h, backgroundColor: color, borderRadius: r, borderWidth: Math.max(4, 6 * s), transform: [{ translateY: press.interpolate({ inputRange: [0, 1], outputRange: [0, depth * 0.8] }) }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function Card({ style, children }: { style?: ViewStyle; children: React.ReactNode }) {
  const s = useScale();
  return <View style={[styles.card, { borderRadius: 44 * s, borderWidth: 7 * s }, style]}>{children}</View>;
}

export function Pill({ children }: { children: React.ReactNode }) {
  const s = useScale();
  return <View style={[styles.pill, { borderWidth: 5 * s, paddingVertical: 6 * s, paddingLeft: 10 * s, paddingRight: 18 * s, gap: 8 * s }]}>{children}</View>;
}

export function Counters() {
  const p = useProgress(); const s = useScale();
  return (
    <View style={{ flexDirection: 'row', gap: 12 * s }}>
      <Pill><Star size={40 * s} /><Text style={[styles.pillText, { fontSize: 30 * s }]}>{p.totalStars}</Text></Pill>
      <Pill><Gem size={40 * s} /><Text style={[styles.pillText, { fontSize: 30 * s }]}>{p.jewels}</Text></Pill>
    </View>
  );
}

export function Screen({ bg, title, onHome, children, titleSize = 54, onSkip }: { bg: any; title?: string; onHome?: () => void; children: React.ReactNode; titleSize?: number; onSkip?: () => void }) {
  const s = useScale();
  const dev = useProgress().dev;
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <Image source={bg} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />
      <View style={{ flex: 1, paddingHorizontal: 22 * s, paddingTop: 18 * s }}>
        {title !== undefined && (
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 90 * s, zIndex: 20, elevation: 20 }}>
            {/* iPadOS keeps the top-left corner for its own window buttons, so home lives top-right */}
            <View style={{ width: 330 * s }} pointerEvents="none" />
            <View style={{ flex: 1, alignItems: 'center' }} pointerEvents="none"><BubbleText text={title} size={Math.min(titleSize, 50) * s} /></View>
            <View style={{ width: 330 * s, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 * s }}>
              <View pointerEvents="none"><Counters /></View>
              {onHome && <Btn3D hitSlop={16} onPress={onHome} color={C.pink} shade={C.pinkDeep} w={84 * s} h={76 * s} radius={26 * s}><Castle size={44 * s} /></Btn3D>}
            </View>
          </View>
        )}
        <View style={{ flex: 1 }}>{children}</View>
      </View>
      {dev && onSkip && (
        <Pressable onPress={onSkip} hitSlop={10} style={{ position: 'absolute', left: 22 * s, top: 112 * s, backgroundColor: 'rgba(40,20,60,0.75)', borderRadius: 14 * s, paddingVertical: 6 * s, paddingHorizontal: 14 * s }}>
          <Text style={{ color: '#fff', fontSize: 18 * s, fontWeight: '700' }}>DEV skip ›</Text>
        </Pressable>
      )}
    </View>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const s = useScale();
  const w = useRef(new Animated.Value(value)).current;
  useEffect(() => { Animated.timing(w, { toValue: value, duration: 400, useNativeDriver: false }).start(); }, [value]);
  return (
    <View style={{ height: 16 * s, backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 9 * s, overflow: 'hidden', marginTop: 6 * s, marginHorizontal: 18 * s }}>
      <Animated.View style={{ height: '100%', backgroundColor: C.gold, borderRadius: 9 * s, width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

/** A little bounce when something new arrives (a word, a problem). */
export function Pop({ k, children, style }: { k: any; children: React.ReactNode; style?: ViewStyle }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { a.setValue(0); Animated.spring(a, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start(); }, [k]);
  return <Animated.View style={[style, { transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }], opacity: a }]}>{children}</Animated.View>;
}

/** Shake for a miss. Call shake() from the parent through the ref value. */
export function useShake() {
  const v = useRef(new Animated.Value(0)).current;
  const shake = () => Animated.sequence([-1, 1, -1, 1, 0].map(t => Animated.timing(v, { toValue: t, duration: 70, useNativeDriver: true }))).start();
  const style = { transform: [{ translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-14, 14] }) }] };
  return { shake, style };
}

/** Stars that burst out of the middle of the screen. */
export function Burst({ fire }: { fire: number }) {
  const s = useScale();
  const parts = useRef(Array.from({ length: 14 }, () => new Animated.Value(0))).current;
  const dirs = useRef(Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2 + Math.random() * 0.4, d: 180 + Math.random() * 200 }))).current;
  useEffect(() => {
    if (!fire) return;
    parts.forEach(p => p.setValue(0));
    Animated.stagger(15, parts.map(p => Animated.timing(p, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }))).start();
  }, [fire]);
  if (!fire) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {parts.map((p, i) => (
        <Animated.View key={i} style={{ position: 'absolute', opacity: p.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [
          { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(dirs[i].a) * dirs[i].d * s] }) },
          { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(dirs[i].a) * dirs[i].d * s] }) },
          { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.3] }) },
        ] }}>
          <Star size={44 * s} color={['#ffc93c', '#ff5fa2', '#3fcf9a', '#a67cf0'][i % 4]} />
        </Animated.View>
      ))}
    </View>
  );
}

export const styles = StyleSheet.create({
  btnFace: { position: 'absolute', left: 0, right: 0, top: 0, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: 'rgba(255,250,245,0.95)', borderColor: '#fff', shadowColor: '#7a2e6e', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 10 } },
  pill: { backgroundColor: C.cream, borderColor: '#fff', borderRadius: 999, flexDirection: 'row', alignItems: 'center' },
  pillText: { fontFamily: F.bubble, color: C.ink },
  label: { fontFamily: F.bubble, color: '#fff', textShadowColor: 'rgba(0,0,0,0.18)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
});
