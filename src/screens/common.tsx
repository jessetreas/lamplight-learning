import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { Btn3D, Burst, Card, useScale, styles } from '../ui/Kit';
import { Arrow, Gem, Mic, Speaker, Star } from '../ui/Icons';
import BubbleText from '../ui/BubbleText';
import { listenFor, micAvailable, stopListening } from '../listen';
import { getState } from '../core/profile';
import { say } from '../voice';

/** Mic + replay + next. Falls back to grown-up check buttons when the mic is off or not allowed. */
export function MicRow({ word, soundsLike, onHear, onReplay, onNext, canNext, busy, setHint }: {
  word: string; soundsLike: string[]; onHear: (ok: boolean) => void; onReplay: () => void; onNext: () => void; canNext: boolean; busy: boolean; setHint: (t: string) => void;
}) {
  const s = useScale();
  const [mic, setMic] = useState<boolean | null>(null);
  const [on, setOn] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (getState().settings.grownupCheck) setMic(false); else micAvailable().then(setMic); return () => stopListening(); }, []);
  useEffect(() => {
    if (!on) { pulse.stopAnimation(); pulse.setValue(0); return; }
    Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(pulse, { toValue: 0, duration: 600, useNativeDriver: true })])).start();
  }, [on]);
  const go = async () => {
    if (busy || on) { stopListening(); return; }
    setOn(true); setHint('Listening...');
    const r = await listenFor(word, soundsLike, t => setHint('I heard: ' + t));
    setOn(false);
    if (!r.ok && r.heard.length === 0) { setHint('I did not hear you. Tap and try again!'); return; }
    onHear(r.ok);
  };
  const useGrownup = mic === false;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36 * s }}>
      <Btn3D onPress={onReplay} color="#fff" shade="#d7b6e6" w={110 * s} h={110 * s} round disabled={busy || on}><Speaker size={56 * s} /></Btn3D>
      {useGrownup ? (
        <View style={{ flexDirection: 'row', gap: 18 * s }}>
          <Btn3D onPress={() => onHear(false)} color="#fff" shade="#d7b6e6" w={190 * s} h={96 * s} disabled={busy}><Text style={{ fontFamily: F.bubble, fontSize: 26 * s, color: C.ink }}>Try again</Text></Btn3D>
          <Btn3D onPress={() => onHear(true)} color={C.mint} shade={C.mintDeep} w={210 * s} h={96 * s} disabled={busy}><Text style={[styles.label, { fontSize: 28 * s }]}>Got it!</Text></Btn3D>
        </View>
      ) : (
        <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] }}>
          <Btn3D onPress={go} color={on ? '#ff4d8f' : C.pink} shade={C.pinkDeep} w={170 * s} h={170 * s} round disabled={busy && !on}><Mic size={84 * s} /></Btn3D>
        </Animated.View>
      )}
      <Btn3D onPress={onNext} color="#fff" shade="#d7b6e6" w={110 * s} h={110 * s} round disabled={!canNext || busy}><Arrow size={56 * s} /></Btn3D>
    </View>
  );
}

export function Hint({ text }: { text: string }) {
  const s = useScale();
  if (!text) return null;
  return (
    <View style={{ alignSelf: 'center', backgroundColor: '#fff', borderRadius: 26 * s, paddingVertical: 8 * s, paddingHorizontal: 22 * s, marginVertical: 10 * s, shadowColor: '#7a2e6e', shadowOpacity: 0.2, shadowRadius: 0, shadowOffset: { width: 0, height: 5 } }}>
      <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: C.ink }}>{text}</Text>
    </View>
  );
}

export const praiseKey = (n: number) => ['yes', 'gotit', 'super', 'waytogo'][n % 4];
