// Grown-ups only: type a number that is written out in words. Children who can't read yet can't pass it.
// Used before setup, the parent area, purchases and anything that leaves the app.
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Btn, Field, H, P, Row, Sheet } from '../ui/Grown';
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
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Sheet width={640} scroll={false}>
        <H>Grown-ups only</H>
        <P soft>{why} Type this number using digits:</P>
        <P><H size={2}>{words(target)}</H></P>
        <Field value={v} onChange={t => { setWrong(false); setV(t.replace(/\D/g, '')); }} keyboard="number-pad" placeholder="Digits" autoFocus onSubmit={check} />
        {wrong && <P soft>That's not it. Try again.</P>}
        <Row style={{ justifyContent: 'flex-end', marginTop: 8 * s }}>
          {onCancel && <Btn title="Back" kind="quiet" onPress={onCancel} />}
          <Btn title="Continue" onPress={check} disabled={!v} />
        </Row>
      </Sheet>
    </View>
  );
}
