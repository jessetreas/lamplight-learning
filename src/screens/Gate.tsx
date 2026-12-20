// Grown-ups only: type a number that is written out in words. Children who can't read yet can't pass it.
// Used before setup, the parent area, purchases and anything that leaves the app.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, G, H, P, Row, Sheet } from '../ui/Grown';
import { F } from '../ui/theme';
import { useScale } from '../ui/Kit';

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = (n: number) => TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');

export default function Gate({ onPass, onCancel, why = 'This part is for grown-ups.' }: { onPass: () => void; onCancel?: () => void; why?: string }) {
  const s = useScale();
  const target = useMemo(() => 21 + Math.floor(Math.random() * 78), []);
  const [v, setV] = useState('');
  const [wrong, setWrong] = useState(false);
  const check = () => (Number(v) === target ? onPass() : (setWrong(true), setV('')));
  const press = (k: string) => { setWrong(false); setV(x => (k === '⌫' ? x.slice(0, -1) : x.length < 2 ? x + k : x)); };
  // Our own number pad, so the iPad keyboard never covers the question or gets stuck.
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Sheet width={820} scroll={false}>
        <Row gap={30} style={{ alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 14 * s }}>
            <H>Grown-ups only</H>
            <P soft>{why} Type this number using digits:</P>
            <H size={2}>{words(target)}</H>
            <View style={{ height: 84 * s, borderRadius: 20 * s, borderWidth: 3 * s, borderColor: wrong ? '#e05a5a' : G.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.bubble, fontSize: 44 * s, color: v ? G.ink : '#c3bbd6' }}>{v || 'Digits'}</Text>
            </View>
            {wrong && <P soft>That's not it. Try again.</P>}
            <Row style={{ justifyContent: 'flex-end' }}>
              {onCancel && <Btn title="Back" kind="quiet" onPress={onCancel} />}
              <Btn title="Continue" onPress={check} disabled={!v} />
            </Row>
          </View>
          <View style={{ width: 270 * s, flexDirection: 'row', flexWrap: 'wrap', gap: 10 * s, justifyContent: 'center' }}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, i) => k ? (
              <Pressable key={i} onPress={() => press(k)} style={({ pressed }) => ({ width: 80 * s, height: 70 * s, borderRadius: 18 * s, backgroundColor: pressed ? G.pick : '#fff', borderWidth: 2 * s, borderColor: G.line, alignItems: 'center', justifyContent: 'center' })}>
                <Text style={{ fontFamily: F.bubble, fontSize: 32 * s, color: G.ink }}>{k}</Text>
              </Pressable>
            ) : <View key={i} style={{ width: 80 * s, height: 70 * s }} />)}
          </View>
        </Row>
      </Sheet>
    </View>
  );
}
