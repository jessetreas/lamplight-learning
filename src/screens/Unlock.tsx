// Shown to a child who reaches lessons beyond the free weeks: friendly, no prices, no buttons
// that buy anything. Only the grown-ups area (behind the grown-up check) offers the subscription.
import React from 'react';
import { Text, View } from 'react-native';
import { Frame } from '../ui/Frame';
import { Btn3D, Card, useScale } from '../ui/Kit';
import { F } from '../ui/theme';
import { useWorld } from '../ui/worldArt';
import { say } from '../core/voice';

export default function Unlock({ onGrownups, onBack }: { onGrownups: () => void; onBack: () => void }) {
  const s = useScale();
  const { p } = useWorld();
  React.useEffect(() => { say('You finished the free lessons! Ask a grown-up to open the rest of the year.'); }, []);
  return (
    <Frame title="More lessons" onHome={onBack}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingLeft: 160 * s }}>
        <Card style={{ width: 640 * s, padding: 36 * s, alignItems: 'center', gap: 18 * s, backgroundColor: '#fff' }}>
          <Text style={{ fontSize: 72 * s }}>💎</Text>
          <Text style={{ fontFamily: F.bubble, fontSize: 36 * s, color: p.ink, textAlign: 'center' }}>You finished the free lessons!</Text>
          <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: '#6b6282', textAlign: 'center' }}>Ask a grown-up to open the rest of the year.</Text>
          <View style={{ flexDirection: 'row', gap: 18 * s, marginTop: 8 * s }}>
            <Btn3D onPress={onBack} color="#fff" shade={p.soft} w={180 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 24 * s, color: p.deep }}>Back</Text></Btn3D>
            <Btn3D onPress={onGrownups} color={p.main} shade={p.deep} w={230 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 24 * s, color: '#fff' }}>🔒 Grown-ups</Text></Btn3D>
          </View>
        </Card>
      </View>
    </Frame>
  );
}
