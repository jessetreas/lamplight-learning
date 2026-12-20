import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { Btn3D, Burst, Card, useScale, styles } from '../ui/Kit';
import { Arrow, Gem, Mic, Speaker, Star } from '../ui/Icons';
import BubbleText from '../ui/BubbleText';
import Princess, { PRINCESSES } from '../ui/Princess';
import { listenFor, micAvailable, stopListening } from '../listen';
import { getProgress } from '../store';
import { say } from '../voice';

/** Mic + replay + next. Falls back to grown-up check buttons when the mic is off or not allowed. */
export function MicRow({ word, soundsLike, onHear, onReplay, onNext, canNext, busy, setHint }: {
  word: string; soundsLike: string[]; onHear: (ok: boolean) => void; onReplay: () => void; onNext: () => void; canNext: boolean; busy: boolean; setHint: (t: string) => void;
}) {
  const s = useScale();
  const [mic, setMic] = useState<boolean | null>(null);
  const [on, setOn] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (getProgress().grownupCheck) setMic(false); else micAvailable().then(setMic); return () => stopListening(); }, []);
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
          <Btn3D onPress={() => onHear(true)} color={C.mint} shade={C.mintDeep} w={210 * s} h={96 * s} disabled={busy}><Text style={[styles.label, { fontSize: 28 * s }]}>She got it!</Text></Btn3D>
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

/** End-of-level party: stars earned, a new jewel, and a cheering princess. */
export function LevelDone({ stars, opened, onAgain, onMap, section }: { stars: number; opened: boolean; onAgain: () => void; onMap: () => void; section: string }) {
  const s = useScale();
  const [fire, setFire] = useState(0);
  useEffect(() => {
    setFire(1);
    (async () => { await say('g_done'); await say('g_gem'); if (opened) await say('x_levelup'); })();
  }, []);
  const look = section === 'math' ? PRINCESSES.coral : section === 'draw' ? PRINCESSES.luna : PRINCESSES.rosie;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Card style={{ width: 760 * s, paddingVertical: 30 * s, alignItems: 'center' }}>
        <BubbleText text="You did it!" size={86 * s} colors={[C.gold, C.pink]} />
        <View style={{ flexDirection: 'row', gap: 16 * s, marginTop: 10 * s }}>
          {[0, 1, 2].map(i => <Star key={i} size={86 * s} color={i < stars ? '#ffc93c' : '#eadcf0'} />)}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 * s, marginTop: 14 * s }}>
          <Gem size={56 * s} /><Text style={{ fontFamily: F.bubble, fontSize: 32 * s, color: C.ink }}>+1 jewel{opened ? '   New level open!' : ''}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 26 * s, marginTop: 26 * s }}>
          <Btn3D onPress={onAgain} color={C.lavender} shade={C.lavenderDeep} w={230 * s} h={96 * s}><Text style={[styles.label, { fontSize: 32 * s }]}>Play again</Text></Btn3D>
          <Btn3D onPress={onMap} color={C.pink} shade={C.pinkDeep} w={230 * s} h={96 * s}><Text style={[styles.label, { fontSize: 32 * s }]}>Next!</Text></Btn3D>
        </View>
      </Card>
      <View pointerEvents="none" style={{ position: 'absolute', left: 30 * s, bottom: 0 }}><Princess look={look} pose="cheer" width={220 * s} /></View>
      <Burst fire={fire} />
    </View>
  );
}

export const praiseKey = (n: number) => ['yes', 'gotit', 'super', 'waytogo'][n % 4];
