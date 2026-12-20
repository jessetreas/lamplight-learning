import React, { useRef, useEffect, useMemo, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake, styles } from '../ui/Kit';
import { Dot, Thing } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import { MATH_LEVELS, Problem, makeProblem } from '../data/levels';
import { say, sayAll, stopVoice, registerText } from '../voice';
import { finishLevel, starsFor, clearReview, recordMiss, reviewFor } from '../store';
import MathQuiz from './MathQuiz';
import { Hint, LevelDone, praiseKey } from './common';

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
NUM.forEach((n, i) => registerText('n' + i, n));
const BTN: [string, string][] = [[C.sky, C.skyDeep], [C.pink, C.pinkDeep], [C.mint, C.mintDeep], [C.coral, C.coralDeep]];

/** Objects laid out in rows of 5, like a ten frame, so she can see 5 and 10 at a glance. */
function Group({ n, kind, size, gone = 0 }: { n: number; kind: number; size: number; gone?: number }) {
  const rows: number[][] = [];
  for (let i = 0; i < n; i += 5) rows.push(Array.from({ length: Math.min(5, n - i) }, (_, k) => i + k));
  return (
    <View style={{ gap: size * 0.12 }}>
      {rows.map((r, ri) => (
        <View key={ri} style={{ flexDirection: 'row', gap: size * 0.12 }}>
          {r.map(i => (
            <View key={i} style={{ opacity: i >= n - gone ? 0.28 : 1 }}>
              <Thing kind={kind} size={size} />
              {i >= n - gone && <Text style={{ position: 'absolute', left: 0, right: 0, top: -size * 0.12, textAlign: 'center', fontFamily: F.bubble, fontSize: size * 0.95, color: C.pinkDeep }}>x</Text>}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function TenFrame({ filled, size }: { filled: number; size: number }) {
  return (
    <View style={{ gap: size * 0.1, padding: size * 0.18, borderRadius: size * 0.3, borderWidth: 4, borderColor: '#7a2e6e', backgroundColor: '#fff' }}>
      {[0, 1].map(r => <View key={r} style={{ flexDirection: 'row', gap: size * 0.1 }}>{[0, 1, 2, 3, 4].map(c => <Dot key={c} size={size} filled={r * 5 + c < filled} />)}</View>)}
    </View>
  );
}

const Sign = ({ t, size, color }: { t: string; size: number; color: string }) => <Text style={{ fontFamily: F.bubble, fontSize: size, color }}>{t}</Text>;

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

function MathBasic({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = MATH_LEVELS[level];
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(0);
  // add and take-away facts she missed on an earlier day come first
  const reviewQ = useRef<Problem[]>(reviewFor('math').map(r => r.item as Problem).filter(p => p && (p as any).kind));
  const nextProb = (prev?: Problem) => reviewQ.current.shift() ?? makeProblem(L, prev);
  const factKey = (p: Problem) => (p.kind === 'add' || p.kind === 'sub') ? `${p.a}${p.kind}${p.b}` : '';
  const [prob, setProb] = useState<Problem>(() => nextProb());
  const [kind, setKind] = useState(0);
  const [busy, setBusy] = useState(false);
  const [got, setGot] = useState(false);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();

  const ask = (p: Problem) => {
    if (p.kind === 'count') return say('m_count');
    if (p.kind === 'more') return say('m_more');
    if (p.kind === 'bigger') return say('m_bigger');
    if (p.kind === 'make10') return say('m_make10');
    if (p.kind === 'add') return L.pictures ? sayAll(['m_add', 'n' + p.a, 'm_plus', 'n' + p.b]) : sayAll(['m_whatis', 'n' + p.a, 'm_plus', 'n' + p.b]);
    return L.pictures ? sayAll(['m_sub', 'n' + p.a, 'm_minus', 'n' + p.b]) : sayAll(['m_whatis', 'n' + p.a, 'm_minus', 'n' + p.b]);
  };
  const first = useRef(true);
  const posRef = useRef(0); posRef.current = pos;
  useEffect(() => {
    // the first problem is already set up; only make a new one when she plays the level again
    if (first.current) { first.current = false; setKind(Math.floor(Math.random() * 4)); return; }
    reviewQ.current = reviewFor('math').map(r => r.item as Problem).filter(p => p && (p as any).kind); setPos(0); setMistakes(0); setDone(null); const p = nextProb(); setProb(p); setKind(Math.floor(Math.random() * 4));
  }, [round]);
  useEffect(() => { setGot(false); setMiss(0); setHint(''); setBusy(false); ask(prob); return () => stopVoice(); }, [prob]);

  const pickAnswer = async (v: number) => {
    if (busy || got) return;
    setBusy(true);
    try {
    if (v === prob.answer) {
      setGot(true); setFire(f => f + 1);
      if (miss === 0 && factKey(prob)) clearReview('math', factKey(prob));
      const word = prob.kind === 'more' || prob.kind === 'bigger' ? [] : ['n' + prob.answer];
      const here = pos;
      await sayAll([...word, praiseKey(pos)]);
      if (posRef.current === here) { await wait(400); if (posRef.current === here) next(); }
    } else {
      shake(); setMiss(m => m + 1); setMistakes(m => m + 1);
      if (factKey(prob)) recordMiss('math', factKey(prob), prob);
      await say('g_again');
      if (miss >= 1) { setHint('Count with your finger!'); }
    }
    } catch {} finally { setBusy(false); }
  };
  const next = () => {
    if (pos + 1 >= L.problems) { const stars = starsFor(mistakes, L.problems); setDone({ stars, opened: finishLevel('math', level, stars) }); return; }
    setPos(pos + 1); setKind(k => k + 1); setProb(nextProb(prob));
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.math} title="Math" onHome={onHome}><LevelDone section="math" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  const p = prob;
  const big = 76 * s;
  const objSize = (n: number) => (n > 10 ? 54 : n > 5 ? 64 : 74) * s;
  let body: React.ReactNode = null;
  if (p.kind === 'count') body = <Group n={p.a} kind={kind} size={objSize(p.a) * (p.a > 10 ? 0.9 : 1)} />;
  if (p.kind === 'add' || p.kind === 'sub') body = L.pictures ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 22 * s }}>
      {p.kind === 'add' ? <>
        <Group n={p.a} kind={kind} size={objSize(p.a + p.b)} /><Sign t="+" size={big} color={C.pink} /><Group n={p.b} kind={kind} size={objSize(p.a + p.b)} />
      </> : <Group n={p.a} kind={kind} size={objSize(p.a)} gone={p.b} />}
      <Sign t="=" size={big} color={C.lavender} /><Sign t={got ? String(p.answer) : '?'} size={big * 1.3} color={got ? C.mintDeep : C.ink} />
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 26 * s }}>
      <Sign t={String(p.a)} size={big * 1.8} color={C.ink} /><Sign t={p.kind === 'add' ? '+' : '-'} size={big * 1.6} color={C.pink} />
      <Sign t={String(p.b)} size={big * 1.8} color={C.ink} /><Sign t="=" size={big * 1.6} color={C.lavender} /><Sign t={got ? String(p.answer) : '?'} size={big * 1.8} color={got ? C.mintDeep : C.ink} />
    </View>
  );
  if (p.kind === 'make10') body = (
    <View style={{ alignItems: 'center', gap: 14 * s }}>
      <TenFrame filled={got ? 10 : p.a} size={64 * s} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 * s }}>
        <Sign t={String(p.a)} size={big} color={C.ink} /><Sign t="+" size={big} color={C.pink} /><Sign t={got ? String(p.answer) : '?'} size={big} color={got ? C.mintDeep : C.ink} />
        <Sign t="=" size={big} color={C.lavender} /><Sign t="10" size={big} color={C.ink} />
      </View>
    </View>
  );
  const side = (i: 0 | 1) => {
    const n = i === 0 ? p.a : p.b;
    return (
      <Btn3D key={i} onPress={() => pickAnswer(i)} color={got && p.answer === i ? '#d6f7e8' : '#fff'} shade="#e3b8d4" w={360 * s} h={300 * s} radius={36 * s}>
        {p.kind === 'more' ? <Group n={n} kind={kind + i} size={52 * s} /> : <Sign t={String(n)} size={170 * s} color={C.ink} />}
      </Btn3D>
    );
  };
  const twoSided = p.kind === 'more' || p.kind === 'bigger';
  return (
    <Screen bg={BG.math} title="Math" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / L.problems} />
      <View style={{ flex: 1, paddingLeft: 200 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            {twoSided ? (
              <View style={{ flexDirection: 'row', gap: 40 * s, marginTop: 30 * s }}>{side(0)}{side(1)}</View>
            ) : (
              <Card style={{ width: 860 * s, minHeight: 360 * s, marginTop: 22 * s, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 * s }}>{body}</Card>
            )}
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 18 * s, left: 200 * s, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 30 * s }}>
          {!twoSided && p.choices.map((c, i) => (
            <Btn3D key={c} onPress={() => pickAnswer(c)} color={BTN[i % 4][0]} shade={BTN[i % 4][1]} w={L.choices > 3 ? 150 * s : 170 * s} h={140 * s} radius={36 * s}>
              <Text style={[styles.label, { fontSize: 88 * s, lineHeight: 104 * s }]}>{c}</Text>
            </Btn3D>
          ))}
          <Btn3D onPress={() => { if (got || miss >= 2) next(); else ask(p); }} color="#fff" shade="#d7b6e6" w={110 * s} h={110 * s} round disabled={busy}>
            <Text style={[styles.label, { color: C.lavender, fontSize: 52 * s }]}>{got || miss >= 2 ? '>' : '?'}</Text>
          </Btn3D>
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.coral} pose={got ? 'cheer' : 'stand'} width={200 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}

/** Levels 1-10 are the counting and adding games; levels 11-20 are the rest of the year. */
export default function MathGame(props: { level: number; onMap: () => void; onHome: () => void }) {
  return props.level >= 10 ? <MathQuiz {...props} /> : <MathBasic {...props} />;
}
