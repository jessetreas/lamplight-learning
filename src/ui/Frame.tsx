// The frame every screen sits in: the world's picture, a header with the home button,
// a title and the child's treasure, and the world's guide character.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { F } from './theme';
import { Btn3D, useScale } from './Kit';
import { Castle } from './Icons';
import { useWorld, GUIDE_ASPECT } from './worldArt';
import { useProfiles } from '../core/profile';

export function Frame({ title, onHome, onSkip, children, bg = 'play', guide = true, cheer = 0, guideSide = 'left' }: {
  title?: string; onHome?: () => void; onSkip?: () => void; children: React.ReactNode;
  bg?: 'home' | 'play'; guide?: boolean; cheer?: number; guideSide?: 'left' | 'right';
}) {
  const s = useScale();
  const { world, p, art, child } = useWorld();
  const { settings } = useProfiles();
  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: p.soft }}>
      <Image source={art[bg]} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />
      {guide && <Guide cheer={cheer} side={guideSide} />}
      <View style={{ flex: 1, paddingHorizontal: 22 * s, paddingTop: 16 * s }}>
        {title !== undefined && (
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 86 * s, zIndex: 20 }}>
            <View style={{ width: 320 * s }} pointerEvents="none" />
            <View style={{ flex: 1, alignItems: 'center' }} pointerEvents="none">
              <View style={{ backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 999, paddingHorizontal: 30 * s, paddingVertical: 8 * s }}>
                <Text numberOfLines={1} style={{ fontFamily: F.bubble, fontSize: 34 * s, color: p.ink }}>{title}</Text>
              </View>
            </View>
            <View style={{ width: 320 * s, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 * s }}>
              <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingVertical: 8 * s, paddingHorizontal: 18 * s }}>
                <Text style={{ fontSize: 28 * s }}>{world.emoji}</Text>
                <Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: p.ink }}>{child?.treasure ?? 0}</Text>
              </View>
              {onHome && <Btn3D hitSlop={16} onPress={onHome} color={p.main} shade={p.deep} w={84 * s} h={76 * s} radius={26 * s}><Castle size={42 * s} /></Btn3D>}
            </View>
          </View>
        )}
        <View style={{ flex: 1 }}>{children}</View>
      </View>
      {settings.dev && onSkip && (
        <Pressable onPress={onSkip} hitSlop={10} style={{ position: 'absolute', left: 22 * s, top: 108 * s, backgroundColor: 'rgba(30,20,50,0.75)', borderRadius: 14 * s, paddingVertical: 6 * s, paddingHorizontal: 14 * s }}>
          <Text style={{ color: '#fff', fontSize: 18 * s, fontWeight: '700' }}>DEV skip ›</Text>
        </Pressable>
      )}
    </View>
  );
}

/** The guide stands in a corner and hops when the child gets something right. */
export function Guide({ cheer = 0, side = 'left', height = 250 }: { cheer?: number; side?: 'left' | 'right'; height?: number }) {
  const s = useScale();
  const { world, art } = useWorld();
  const hop = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, []);
  useEffect(() => {
    if (!cheer) return;
    hop.setValue(0);
    Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.bounce, useNativeDriver: true }),
    ]).start();
  }, [cheer]);
  const h = height * s, w = h * GUIDE_ASPECT[world.id];
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', bottom: 0, [side]: 10 * s, width: w, height: h,
      transform: [
        { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -46 * s] }) },
        { scale: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }) },
      ],
    }}>
      <Image source={art.guide} style={{ width: w, height: h }} resizeMode="contain" />
    </Animated.View>
  );
}
