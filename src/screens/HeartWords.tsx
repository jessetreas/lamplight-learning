import React, { useRef, useEffect, useMemo, useState } from 'react';
import { Text, View, Animated } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake } from '../ui/Kit';
import Princess, { PRINCESSES } from '../ui/Princess';
import { HEART_WORDS, READ_LEVELS, SOUNDS_LIKE, heartKey } from '../data/levels';
import { say, sayAll, stopVoice, registerText } from '../voice';
import { finishLevel, starsFor, update, clearReview, recordMiss, reviewFor } from '../store';
import { Hint, LevelDone, MicRow, praiseKey } from './common';
import { stopListening } from '../listen';

HEART_WORDS.forEach(h => registerText(heartKey(h.word), `${h.word}. ${h.sentence.replace(/"/g, '')}`));

function deckFor(level: number) {
  const L = READ_LEVELS[level];
  let ids = [...L.words];
  if (L.shuffle) ids.sort(() => Math.random() - 0.5);
  else ids = [...ids.sort(() => Math.random() - 0.5)]; // vary the order every time
  return ids.slice(0, L.count ?? ids.length);
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function HeartWords({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const [round, setRound] = useState(0);
  const deck = useMemo(() => { const r = reviewFor('read').map(x => x.item as number); return [...r, ...deckFor(level).filter(i => !r.includes(i))]; }, [level, round]);
  const L = READ_LEVELS[level];
  const [pos, setPos] = useState(0);
  const [busy, setBusy] = useState(false);
  const [got, setGot] = useState(false);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const h = HEART_WORDS[deck[pos]];
  const posRef = useRef(0); posRef.current = pos;

  useEffect(() => { setPos(0); setMistakes(0); setDone(null); say('r_intro'); return () => { stopVoice(); stopListening(); }; }, [round]);
  useEffect(() => { setGot(false); setMiss(0); setHint(''); setBusy(false); }, [pos, round]);

  const onHear = async (ok: boolean) => {
    setBusy(true);
    try {
    if (ok) {
      setGot(true); setFire(f => f + 1);
      if (miss === 0) clearReview('read', h.word);
      if (miss === 0) update(p => ({ ...p, mastered: { ...p.mastered, [h.word]: (p.mastered[h.word] ?? 0) + 1 } }));
      setHint('');
      const here = pos;
      await sayAll([praiseKey(pos), heartKey(h.word)]);
      if (posRef.current === here) { await wait(400); if (posRef.current === here) next(); }
    } else {
      shake(); setMiss(m => m + 1); setMistakes(m => m + 1); recordMiss('read', h.word, deck[pos]);
      setHint('Good try! Listen...');
      await sayAll(['goodtry', heartKey(h.word)]);
      setHint(miss >= 1 ? 'Say it one more time, or tap the arrow.' : 'Your turn! Tap the microphone.');
    }
    } catch {} finally { setBusy(false); }
  };
  const next = () => {
    if (pos + 1 >= deck.length) {
      const stars = starsFor(mistakes, deck.length);
      setDone({ stars, opened: finishLevel('read', level, stars) });
      return;
    }
    setPos(pos + 1);
  };
  const skip = () => { stopVoice(); stopListening(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.read} title="Heart Words" onHome={onHome}><LevelDone section="read" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  // highlight the heart word inside its sentence
  const m = h.sentence.match(new RegExp(`\\b${h.word}\\b`, 'i'));
  const showSentence = L.showSentence || got;
  return (
    <Screen bg={BG.read} title="Heart Words" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / deck.length} />
      <View style={{ flex: 1, paddingLeft: 210 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 800 * s, minHeight: 380 * s, marginTop: 22 * s, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 * s }}>
              <Text style={{ fontFamily: F.read, fontSize: 190 * s, lineHeight: 220 * s, color: got ? C.pinkDeep : C.ink }}>{h.word}</Text>
              <Text style={{ fontFamily: F.read, fontSize: 46 * s, color: C.ink, opacity: showSentence ? 1 : 0 }}>
                {m ? <>{h.sentence.slice(0, m.index)}<Text style={{ backgroundColor: '#ffe066' }}> {m[0]} </Text>{h.sentence.slice((m.index ?? 0) + m[0].length)}</> : h.sentence}
              </Text>
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 14 * s, left: 210 * s, right: 0 }}>
          <MicRow word={h.word} soundsLike={SOUNDS_LIKE[h.word.toLowerCase()] ?? []} onHear={onHear} onReplay={() => say(heartKey(h.word))}
            onNext={next} canNext={got || miss >= 2} busy={busy} setHint={setHint} />
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.rosie} pose={got ? 'cheer' : 'stand'} width={210 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
