import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake, styles } from '../ui/Kit';
import { Speaker } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import { SPELL_LEVELS, SpellItem, letterKey } from '../data/more';
import { say, sayAll, stopVoice } from '../voice';
import { clearReview, finishLevel, recordMiss, reviewFor, starsFor } from '../store';
import { Hint, LevelDone, praiseKey } from './common';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function Spell({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = SPELL_LEVELS[level];
  const [round, setRound] = useState(0);
  // a couple of words she missed on an earlier day come first
  const items = useMemo<SpellItem[]>(() => [...reviewFor('spell').map(r => r.item), ...L.make()], [round]);
  const [pos, setPos] = useState(0);
  const [filled, setFilled] = useState(0);       // letters placed so far
  const [used, setUsed] = useState<number[]>([]); // tile indexes used
  const [miss, setMiss] = useState(0);           // misses on this word
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const posRef = useRef(0); posRef.current = pos;
  const it = items[pos];
  const word = it.word.toLowerCase();

  const ask = () => sayAll(['s_spell', it.voice]);
  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => { setFilled(0); setUsed([]); setMiss(0); setHint(''); setBusy(false); const t = setTimeout(ask, pos === 0 ? 700 : 150); return () => clearTimeout(t); }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('spell', level, stars) }); return; }
    setPos(pos + 1);
  };
  const tap = async (i: number) => {
    if (busy || filled >= word.length || used.includes(i)) return;
    const ch = it.tiles[i];
    if (ch === word[filled]) {
      const nowFilled = filled + 1;
      setUsed(u => [...u, i]); setFilled(nowFilled); setHint('');
      if (nowFilled < word.length) { say(letterKey(ch)); return; }
      setBusy(true); setFire(f => f + 1);
      if (miss === 0) clearReview('spell', it.word);
      const here = pos;
      await sayAll([letterKey(ch), it.voice, praiseKey(pos)]);
      if (posRef.current === here) { await wait(300); if (posRef.current === here) next(); }
      return;
    }
    shake(); setMiss(m => m + 1); setMistakes(m => m + 1); recordMiss('spell', it.word, it);
    setHint(miss >= 1 ? 'Look for the glowing letter!' : 'Listen to the word again.');
    await sayAll([letterKey(ch), 's_oops', it.voice]);
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };
  // after two misses on a word, the letter she needs glows
  const glow = miss >= 2 ? it.tiles.findIndex((t, i) => !used.includes(i) && t === word[filled]) : -1;

  if (done) return <Screen bg={BG.spell} title="Spelling" onHome={onHome}><LevelDone section="spell" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  const slot = Math.min(150, 640 / Math.max(word.length, 3)) * s;
  return (
    <Screen bg={BG.spell} title="Spelling" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      <View style={{ flex: 1, paddingLeft: 200 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 820 * s, minHeight: 300 * s, marginTop: 22 * s, alignItems: 'center', justifyContent: 'center', paddingVertical: 18 * s, gap: 18 * s }}>
              <Btn3D onPress={ask} color="#fff" shade="#d7b6e6" w={110 * s} h={100 * s} round><Speaker size={56 * s} /></Btn3D>
              <View style={{ flexDirection: 'row', gap: 12 * s }}>
                {word.split('').map((ch, i) => (
                  <View key={i} style={{ width: slot, height: slot * 1.15, borderRadius: 22 * s, borderWidth: 5 * s, borderStyle: i < filled ? 'solid' : 'dashed', borderColor: i < filled ? C.mint : i === filled ? C.pink : C.lavender, backgroundColor: i < filled ? '#fff' : 'rgba(166,124,240,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.read, fontSize: slot * 0.75, lineHeight: slot * 0.95, color: C.ink }}>{i < filled ? ch : ''}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 16 * s, left: 200 * s, right: 0, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 * s }}>
          {it.tiles.map((t, i) => (
            <View key={i + t} style={{ opacity: used.includes(i) ? 0.25 : 1, borderRadius: 30 * s, borderWidth: i === glow ? 6 * s : 0, borderColor: C.gold, padding: i === glow ? 0 : 6 * s }}>
              <Btn3D onPress={() => tap(i)} color={C.cream} shade="#e3b8d4" w={112 * s} h={112 * s} radius={28 * s} disabled={used.includes(i)}>
                <Text style={{ fontFamily: F.read, fontSize: 74 * s, lineHeight: 92 * s, color: C.ink }}>{t}</Text>
              </Btn3D>
            </View>
          ))}
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.stella} pose={fire % 2 ? 'cheer' : 'stand'} width={200 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
