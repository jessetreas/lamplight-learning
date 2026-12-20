import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { Btn3D, Screen, useScale, styles } from '../ui/Kit';
import { Lock, Star } from '../ui/Icons';
import { Section, isUnlocked, useProgress } from '../store';
import { say } from '../voice';

const COLORS: Record<Section, [string, string]> = {
  read: ['#ff6fb0', '#d63f86'], phonics: [C.coral, C.coralDeep], math: [C.sky, C.skyDeep], draw: [C.lavender, C.lavenderDeep],
  write: [C.mint, C.mintDeep], spell: [C.gold, C.goldDeep], puzzle: ['#4cc9c0', '#2a9d95'], hunt: ['#f27ad0', '#c94ea6'], bible: ['#f0a93c', '#c47d16'],
};

// Ten stops on a winding path, laid out for 1180x820.
const SPOTS = [[150, 560], [330, 470], [520, 540], [710, 460], [900, 520], [1030, 340], [840, 250], [640, 300], [440, 230], [240, 290]];

export default function LevelMap({ section, title, bg, names, onPick, onHome }: {
  section: Section; title: string; bg: any; names: string[]; onPick: (level: number) => void; onHome: () => void;
}) {
  const s = useScale();
  const p = useProgress();
  const [c, shade] = COLORS[section];
  useEffect(() => { say('x_pick'); }, []);
  // 20-level sections show two maps; open on the page with her next level
  const pages = Math.ceil(names.length / 10);
  const firstOpen = p.stars[section].findIndex(x => x === 0);
  const [page, setPage] = useState(pages > 1 && firstOpen >= 10 ? 1 : 0);
  const off = page * 10;
  const path = 'M' + SPOTS.map(([x, y]) => `${x * s} ${y * s - 30 * s}`).join(' L');
  return (
    <Screen bg={bg} title={title} onHome={onHome}>
      <View style={{ flex: 1 }}>
        <Svg pointerEvents="none" style={{ position: 'absolute', left: -22 * s, top: -108 * s }} width={1180 * s} height={820 * s}>
          <Path d={path} stroke="#fff" strokeWidth={22 * s} strokeDasharray={`${4 * s} ${26 * s}`} strokeLinecap="round" fill="none" opacity={0.9} />
        </Svg>
        {SPOTS.map(([x, y], j) => {
          const i = j + off;
          if (i >= names.length) return null;
          const open = isUnlocked(p, section, i);
          const st = p.stars[section][i];
          const next = open && st === 0;
          return (
            <View key={i} style={{ position: 'absolute', left: x * s - 22 * s - 60 * s, top: y * s - 108 * s - 90 * s, width: 120 * s, alignItems: 'center' }}>
              <Btn3D onPress={() => open ? onPick(i) : say('x_pick')} color={open ? c : '#d9cde0'} shade={open ? shade : '#b9a9c4'} w={110 * s} h={110 * s} round
                style={next ? { transform: [{ scale: 1.12 }] } : undefined}>
                {open ? <Text style={[styles.label, { fontSize: 50 * s }]}>{i + 1}</Text> : <Lock size={44 * s} />}
              </Btn3D>
              <View style={{ flexDirection: 'row', marginTop: 2 * s }}>
                {[0, 1, 2].map(k => <Star key={k} size={28 * s} color={k < st ? '#ffc93c' : 'rgba(255,255,255,0.7)'} />)}
              </View>
              <Text numberOfLines={2} style={{ fontFamily: F.round, fontSize: 15 * s, color: C.ink, textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 10 * s, overflow: 'hidden', paddingHorizontal: 6 * s, marginTop: 2 * s }}>{names[i]}</Text>
            </View>
          );
        })}
        {pages > 1 && (
          <View style={{ position: 'absolute', right: 0, bottom: 10 * s, flexDirection: 'row', gap: 12 * s }}>
            {Array.from({ length: pages }, (_, k) => (
              <Btn3D key={k} onPress={() => setPage(k)} color={k === page ? c : '#fff'} shade={k === page ? shade : '#d7b6e6'} w={(k > page ? 250 : 190) * s} h={86 * s} radius={28 * s}>
                <Text style={[styles.label, { fontSize: 30 * s, color: k === page ? '#fff' : C.lavenderDeep }]}>{k > page ? `More: ${k * 10 + 1} to ${Math.min(names.length, k * 10 + 10)} \u25B6` : k < page ? `\u25C0 ${k * 10 + 1} to ${k * 10 + 10}` : `${k * 10 + 1} to ${Math.min(names.length, k * 10 + 10)}`}</Text>
              </Btn3D>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}
