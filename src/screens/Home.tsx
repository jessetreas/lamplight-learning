import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { C } from '../ui/theme';
import { BG, Btn3D, Counters, Screen, useScale, styles } from '../ui/Kit';
import { Blocks, Book, Chest, Pencil } from '../ui/Icons';
import BubbleText from '../ui/BubbleText';
import Princess, { PRINCESSES } from '../ui/Princess';
import { say } from '../voice';
import { Section } from '../store';
import DevLock from '../ui/DevLock';

export default function Home({ go, onParent }: { go: (s: Section | 'treasure') => void; onParent: () => void }) {
  const s = useScale();
  useEffect(() => { const t = setTimeout(() => say('h_hi'), 500); return () => clearTimeout(t); }, []);
  const tile = (label: string, icon: React.ReactNode, color: string, shade: string, to: Section, voice: string) => (
    <Btn3D key={to} onPress={() => { say(voice); go(to); }} color={color} shade={shade} w={204 * s} h={146 * s} radius={34 * s}>
      {icon}
      <Text style={[styles.label, { fontSize: 25 * s, marginTop: 2 * s }]}>{label}</Text>
    </Btn3D>
  );
  const emo = (e: string) => <Text style={{ fontSize: 58 * s, lineHeight: 70 * s }}>{e}</Text>;
  return (
    <Screen bg={BG.home}>
      <View style={{ alignItems: 'center', marginTop: 4 * s }}>
        {/* Long-press the title for the grown-up settings */}
        <Pressable onLongPress={onParent} delayLongPress={2500}>
          <BubbleText text="Whitlee's Game" size={100 * s} />
        </Pressable>
      </View>
      <View style={{ position: 'absolute', right: 0, top: 6 * s }}><Counters /></View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 168 * s, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 18 * s }}>
          {tile('Heart Words', <Book size={64 * s} />, '#ff6fb0', C.pinkDeep, 'read', 'h_heart')}
          {tile('Word Families', <Blocks size={64 * s} />, C.coral, C.coralDeep, 'phonics', 'h_phonics')}
          {tile('Spelling', emo('🔤'), C.gold, C.goldDeep, 'spell', 'h_spell')}
          {tile('Sound Hunt', emo('🔎'), '#f27ad0', '#c94ea6', 'hunt', 'h_hunt')}
          {tile('Bible', emo('✝️'), '#f0a93c', '#c47d16', 'bible', 'bi_intro')}
        </View>
        <View style={{ flexDirection: 'row', gap: 18 * s, marginTop: 16 * s }}>
          {tile('Math', <Text style={[styles.label, { fontSize: 50 * s, lineHeight: 66 * s }]}>1+2</Text>, C.sky, C.skyDeep, 'math', 'h_math')}
          {tile('Puzzles', emo('🧩'), '#4cc9c0', '#2a9d95', 'puzzle', 'h_puzzle')}
          {tile('Writing', emo('✏️'), C.mint, C.mintDeep, 'write', 'h_write')}
          {tile('Listen & Draw', <Pencil size={64 * s} />, C.lavender, C.lavenderDeep, 'draw', 'h_draw')}
        </View>
      </View>
      <View style={{ position: 'absolute', right: 10 * s, bottom: 24 * s, alignItems: 'center' }}>
        <Btn3D onPress={() => { say('h_treasure'); go('treasure'); }} color={C.gold} shade={C.goldDeep} w={180 * s} h={150 * s}>
          <Chest size={80 * s} />
          <Text style={[styles.label, { fontSize: 26 * s }]}>Treasure</Text>
        </Btn3D>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 10 * s, bottom: -6 * s }}><Princess look={PRINCESSES.rosie} pose="wave" width={220 * s} /></View>
      <DevLock />
    </Screen>
  );
}
