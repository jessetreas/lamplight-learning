import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake } from '../ui/Kit';
import { Speaker, Star } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import BubbleText from '../ui/BubbleText';
import { HUNT_LEVELS } from '../data/more';
import { picKey, hasSound } from '../data/pictures';
import { rimeKey, wordKey } from '../data/phonics';
import { say, sayAll, stopVoice } from '../voice';
import { finishLevel, starsFor } from '../store';
import { Hint, LevelDone, praiseKey } from './common';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function Hunt({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = HUNT_LEVELS[level];
  const [round, setRound] = useState(0);
  const items = useMemo(() => L.make(), [round]);
  const [pos, setPos] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [bad, setBad] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const posRef = useRef(0); posRef.current = pos;
  const it = items[pos];

  const isYes = (i: number) => it.type === 'pics' ? hasSound(it.cards[i], it.letter) : (it.cards[i] as string).toLowerCase().endsWith(it.fam.rime);
  const total = it.cards.filter((_, i) => isYes(i)).length;
  const ask = () => it.type === 'pics' ? say(it.voice) : sayAll(['he_find', rimeKey(it.fam.rime)]);
  const cardVoice = (i: number) => it.type === 'pics' ? picKey(it.cards[i].name) : wordKey(it.cards[i] as string);

  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => { setFound([]); setBad([]); setHint(''); setBusy(false); const t = setTimeout(ask, pos === 0 ? 700 : 150); return () => clearTimeout(t); }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('hunt', level, stars) }); return; }
    setPos(pos + 1);
  };
  const tap = async (i: number) => {
    if (busy || found.includes(i)) return;
    if (isYes(i)) {
      const f = [...found, i]; setFound(f); setHint('');
      if (f.length < total) { say(cardVoice(i)); return; }
      setBusy(true); setFire(x => x + 1);
      const here = pos;
      await sayAll([cardVoice(i), 'hu_all']);
      if (posRef.current === here) { await wait(400); if (posRef.current === here) next(); }
      return;
    }
    shake(); setBad(b => [...b, i]); setMistakes(m => m + 1);
    setHint(it.type === 'pics' ? 'Say the word. Listen to the first sound!' : 'Look at the end of the word!');
    await sayAll([cardVoice(i), 'hu_not']);
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.hunt} title="Sound Hunt" onHome={onHome}><LevelDone section="hunt" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  const pics = it.type === 'pics';
  const cols = pics ? 5 : 3, cw = pics ? 150 * s : 230 * s, ch = pics ? 132 * s : 112 * s;
  return (
    <Screen bg={BG.hunt} title="Sound Hunt" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      <View style={{ flex: 1, paddingLeft: 200 * s, alignItems: 'center' }}>
        <Pop k={pos + '-' + round}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 * s, marginTop: 10 * s }}>
            <Btn3D onPress={ask} color="#fff" shade="#d7b6e6" w={90 * s} h={84 * s} round><Speaker size={46 * s} /></Btn3D>
            <Card style={{ paddingHorizontal: 30 * s, paddingVertical: 4 * s }}>
              {pics ? <Text style={{ fontFamily: F.read, fontSize: 76 * s, lineHeight: 96 * s, color: C.pinkDeep }}>{it.letter.toUpperCase()} {it.letter}</Text>
                : <Text style={{ fontFamily: F.read, fontSize: 70 * s, lineHeight: 92 * s, color: C.pinkDeep }}>-{it.fam.rime}</Text>}
            </Card>
            <View style={{ flexDirection: 'row', gap: 4 * s }}>
              {Array.from({ length: total }, (_, i) => <Star key={i} size={40 * s} color={i < found.length ? '#ffc93c' : 'rgba(255,255,255,0.7)'} />)}
            </View>
          </View>
        </Pop>
        <Animated.View style={[shakeStyle, { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * s, width: cols * cw + (cols - 1) * 14 * s, marginTop: 16 * s }]}>
          {it.cards.map((c, i) => {
            const yes = found.includes(i), no = bad.includes(i);
            return (
              <Pressable key={pos + '-' + i} onPress={() => tap(i)} style={{ width: cw, height: ch, borderRadius: 26 * s, backgroundColor: yes ? '#d6f7e8' : no ? '#f3e7ee' : '#fff', borderWidth: 5 * s, borderColor: yes ? C.mint : '#fff', alignItems: 'center', justifyContent: 'center', opacity: no ? 0.5 : 1, shadowColor: '#7a2e6e', shadowOpacity: 0.18, shadowRadius: 0, shadowOffset: { width: 0, height: 5 } }}>
                {pics ? <Text style={{ fontSize: 76 * s, lineHeight: 96 * s }}>{(c as any).e}</Text>
                  : <Text style={{ fontFamily: F.read, fontSize: 54 * s, lineHeight: 70 * s, color: C.ink }}>{c as string}</Text>}
                {yes && <View style={{ position: 'absolute', right: 6 * s, top: 4 * s }}><Star size={30 * s} /></View>}
              </Pressable>
            );
          })}
        </Animated.View>
        <Hint text={hint} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.mira} pose={fire % 2 ? 'cheer' : 'stand'} width={200 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
