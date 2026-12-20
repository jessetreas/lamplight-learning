import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake } from '../ui/Kit';
import { Speaker } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import BubbleText from '../ui/BubbleText';
import { PUZZLE_LEVELS } from '../data/more';
import { say, sayAll, stopVoice } from '../voice';
import { finishLevel, starsFor } from '../store';
import { Hint, LevelDone, praiseKey } from './common';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const isNum = (t: string) => /^[0-9]+$/.test(t);

export default function Puzzle({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = PUZZLE_LEVELS[level];
  const [round, setRound] = useState(0);
  const items = useMemo(() => L.make(), [round]);
  const [pos, setPos] = useState(0);
  const [got, setGot] = useState(false);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const posRef = useRef(0); posRef.current = pos;
  const firstOrder = useRef(true);
  const it = items[pos];
  // choices shrink a little when there are many, so the row never runs off the screen (room: about 900 wide)
  const chW = it.type === 'pattern' ? Math.min(150, (900 - 100 - 100 - 18 * (it.choices.length + 1)) / it.choices.length) : 150;

  const ask = () => {
    if (it.type === 'order' && firstOrder.current) { firstOrder.current = false; return sayAll(['o_front', it.voice]); }
    return say(it.voice);
  };
  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => { setGot(false); setMiss(0); setHint(''); setWrongPick(null); setBusy(false); const t = setTimeout(ask, pos === 0 ? 700 : 150); return () => clearTimeout(t); }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('puzzle', level, stars) }); return; }
    setPos(pos + 1);
  };
  const right = async () => {
    setGot(true); setFire(f => f + 1); setHint(''); setBusy(true);
    const here = pos;
    await say(praiseKey(pos));
    if (posRef.current === here) { await wait(500); if (posRef.current === here) next(); }
  };
  const wrong = async (extra?: string) => {
    shake(); setMiss(m => m + 1); setMistakes(m => m + 1); setBusy(true);
    setHint(it.type === 'order' ? 'The front of the line is by the castle.' : 'Say the pattern out loud!');
    await sayAll(extra ? [extra, it.voice] : ['g_again', it.voice]);
    setBusy(false);
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.puzzle} title="Puzzles" onHome={onHome}><LevelDone section="puzzle" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  let body: React.ReactNode;
  if (it.type === 'pattern') {
    const n = it.seq.length, cell = Math.min(96, 760 / n) * s;
    body = (
      <>
        <View style={{ flexDirection: 'row', gap: 6 * s, alignItems: 'center' }}>
          {it.seq.map((t, i) => (
            <View key={i} style={{ width: cell, height: cell * 1.1, borderRadius: 18 * s, alignItems: 'center', justifyContent: 'center', backgroundColor: i === it.blank ? (got ? '#d6f7e8' : 'rgba(255,95,162,0.12)') : 'transparent', borderWidth: i === it.blank ? 4 * s : 0, borderStyle: 'dashed', borderColor: C.pink }}>
              {i === it.blank && !got ? <Text style={{ fontFamily: F.bubble, fontSize: cell * 0.6, color: C.pink }}>?</Text>
                : isNum(t) ? <Text style={{ fontFamily: F.bubble, fontSize: cell * 0.55, color: C.ink }}>{t}</Text>
                : <Text style={{ fontSize: cell * 0.68, lineHeight: cell * 0.9 }}>{t}</Text>}
            </View>
          ))}
        </View>
      </>
    );
  } else {
    const n = it.row.length, cell = Math.min(110, 700 / n) * s;
    body = (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 * s }}>
        <View style={{ alignItems: 'center', marginRight: 10 * s }}>
          <Text style={{ fontSize: cell * 0.85, lineHeight: cell }}>🏰</Text>
          <Text style={{ fontFamily: F.round, fontSize: 18 * s, color: C.plum }}>front</Text>
        </View>
        {it.row.map((a, i) => (
          <Pressable key={i} disabled={busy || got} onPress={() => {
            if (i === it.answer) right();
            else { setWrongPick(i); wrong('o_was_' + (i + 1)); }
          }} style={{ width: cell, height: cell * 1.25, borderRadius: 20 * s, alignItems: 'center', justifyContent: 'center', backgroundColor: got && i === it.answer ? '#d6f7e8' : wrongPick === i ? 'rgba(255,95,162,0.15)' : 'rgba(255,255,255,0.6)' }}>
            <Text style={{ fontSize: cell * 0.7, lineHeight: cell * 0.9 }}>{a}</Text>
            {(got && i === it.answer) || wrongPick === i ? <Text style={{ fontFamily: F.bubble, fontSize: 18 * s, color: C.plum }}>{['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'][i]}</Text> : null}
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <Screen bg={BG.puzzle} title="Puzzles" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      <View style={{ flex: 1, paddingLeft: 200 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 860 * s, minHeight: 320 * s, marginTop: 22 * s, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 * s }}>
              {body}
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 18 * s, left: 200 * s, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 18 * s }}>
          <Btn3D onPress={() => say(it.voice)} color="#fff" shade="#d7b6e6" w={100 * s} h={100 * s} round><Speaker size={52 * s} /></Btn3D>
          {it.type === 'pattern' && it.choices.map((c, i, all) => (
            <Btn3D key={c + i} onPress={() => (busy || got ? undefined : c === it.answer ? right() : wrong())} color={C.cream} shade="#e3b8d4" w={chW * s} h={140 * s} radius={34 * s}>
              {isNum(c) ? <BubbleText text={c} size={64 * s} /> : <Text style={{ fontSize: 80 * s, lineHeight: 100 * s }}>{c}</Text>}
            </Btn3D>
          ))}
          {miss >= 2 && !got && <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={100 * s} h={100 * s} round><Text style={{ fontFamily: F.bubble, fontSize: 48 * s, color: C.lavender }}>{'>'}</Text></Btn3D>}
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.coral} pose={got ? 'cheer' : 'stand'} width={200 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
