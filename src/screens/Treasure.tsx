import React from 'react';
import { Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Card, Screen, useScale } from '../ui/Kit';
import { Gem, Lock } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import { useProgress } from '../store';

const GEM_COLORS = ['#ff5fa2', '#a67cf0', '#5ab8ff', '#3fcf9a', '#ffc93c', '#ff8a6b'];

export default function Treasure({ onHome }: { onHome: () => void }) {
  const s = useScale();
  const p = useProgress();
  const friends = Object.values(PRINCESSES);
  const nextFriend = friends.find(f => f.unlock > p.jewels);
  return (
    <Screen bg={BG.treasure} title="Treasure" onHome={onHome}>
      <View style={{ flex: 1, alignItems: 'center', gap: 14 * s, paddingTop: 10 * s }}>
        <Card style={{ width: 980 * s, padding: 18 * s }}>
          <Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: C.ink, textAlign: 'center' }}>My jewels: {p.jewels}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 * s, marginTop: 8 * s }}>
            {Array.from({ length: Math.max(20, Math.ceil(p.jewels / 10) * 10) }, (_, i) => (
              <View key={i} style={{ opacity: i < p.jewels ? 1 : 0.18 }}><Gem size={46 * s} color={GEM_COLORS[i % GEM_COLORS.length]} /></View>
            ))}
          </View>
          {nextFriend && <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: C.ink, textAlign: 'center', marginTop: 8 * s }}>{nextFriend.unlock - p.jewels} more jewels to meet Princess {nextFriend.name}!</Text>}
        </Card>
        <View style={{ flexDirection: 'row', gap: 10 * s, alignItems: 'flex-end' }}>
          {friends.map(f => {
            const open = p.jewels >= f.unlock;
            return (
              <View key={f.name} style={{ alignItems: 'center', width: 190 * s }}>
                <View style={{ opacity: open ? 1 : 0.35 }}><Princess look={open ? f : { dress: '#cbbcd6', dress2: '#e8dff0', hair: '#9f90ab', skin: '#ddd0e6' }} pose={open ? 'wave' : 'stand'} width={160 * s} /></View>
                {!open && <View style={{ position: 'absolute', top: 90 * s }}><Lock size={56 * s} /></View>}
                <View style={{ backgroundColor: open ? '#fff' : 'rgba(255,255,255,0.6)', borderRadius: 16 * s, paddingHorizontal: 12 * s, paddingVertical: 4 * s, marginTop: 4 * s }}>
                  <Text style={{ fontFamily: F.bubble, fontSize: 22 * s, color: C.ink }}>{open ? f.name : `${f.unlock} jewels`}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
