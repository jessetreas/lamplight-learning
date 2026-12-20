// Math levels 11-20: one picture or question, three answers to tap.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake } from '../ui/Kit';
import { Speaker } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import BubbleText from '../ui/BubbleText';
import { COINS, Choice, Coin, MATH2_LEVELS, QuizItem, Show } from '../data/math2';
import { say, sayAll, stopVoice } from '../voice';
import { clearReview, finishLevel, recordMiss, reviewFor, starsFor } from '../store';
import { Hint, LevelDone, praiseKey } from './common';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

function CoinPic({ c, scale, label }: { c: Coin; scale: number; label?: boolean }) {
  const k = COINS[c], r = k.r * scale, sz = r * 2 + 6;
  return (
    <Svg width={sz} height={sz}>
      <Circle cx={sz / 2} cy={sz / 2} r={r} fill={k.fill} stroke={k.edge} strokeWidth={3} />
      <Circle cx={sz / 2} cy={sz / 2} r={r * 0.78} fill="none" stroke={k.edge} strokeWidth={1.5} opacity={0.6} />
      {/* a simple head in profile, like on real coins */}
      <Circle cx={sz / 2 - r * 0.05} cy={sz / 2 - r * 0.12} r={r * 0.3} fill={k.edge} opacity={0.35} />
      <Rect x={sz / 2 - r * 0.22} y={sz / 2 + r * 0.12} width={r * 0.4} height={r * 0.3} rx={r * 0.1} fill={k.edge} opacity={0.35} />
      {label && <SvgText x={sz / 2} y={sz / 2 + r * 0.72} fontSize={r * 0.42} fontWeight="bold" fill="#3a2a2a" textAnchor="middle">{k.cents}¢</SvgText>}
    </Svg>
  );
}
function ClockPic({ h, size }: { h: number; size: number }) {
  const c = size / 2, r = size * 0.46, ang = ((h % 12) / 12) * 2 * Math.PI - Math.PI / 2;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill="#fff" stroke={C.plum} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 12) * 2 * Math.PI - Math.PI / 2; return <SvgText key={i} x={c + Math.cos(a) * r * 0.78} y={c + Math.sin(a) * r * 0.78 + size * 0.035} fontSize={size * 0.1} fontWeight="bold" fill={C.ink} textAnchor="middle">{i + 1}</SvgText>; })}
      <Line x1={c} y1={c} x2={c + Math.cos(ang) * r * 0.45} y2={c + Math.sin(ang) * r * 0.45} stroke={C.pinkDeep} strokeWidth={size * 0.045} strokeLinecap="round" />
      <Line x1={c} y1={c} x2={c} y2={c - r * 0.72} stroke={C.lavenderDeep} strokeWidth={size * 0.03} strokeLinecap="round" />
      <Circle cx={c} cy={c} r={size * 0.03} fill={C.plum} />
    </Svg>
  );
}
function FracPic({ parts, size }: { parts: number; size: number }) {
  const c = size / 2, r = size * 0.44;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill="#ffd8ea" stroke={C.plum} strokeWidth={4} />
      <Path d={`M${c} ${c} L${c + r} ${c} A${r} ${r} 0 ${parts === 2 ? 1 : 0} 1 ${c + Math.cos((2 * Math.PI) / parts) * r} ${c + Math.sin((2 * Math.PI) / parts) * r} Z`} fill={C.pink} opacity={0.75} />
      {Array.from({ length: parts }, (_, i) => { const a = (i / parts) * 2 * Math.PI; return <Line key={i} x1={c} y1={c} x2={c + Math.cos(a) * r} y2={c + Math.sin(a) * r} stroke={C.plum} strokeWidth={4} />; })}
    </Svg>
  );
}

function ShowPic({ show, s }: { show: Show; s: number }) {
  switch (show.k) {
    case 'tens': return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 14 * s }}>
        {Array.from({ length: show.tens }, (_, i) => (
          <View key={'t' + i} style={{ width: 30 * s, borderRadius: 6 * s, overflow: 'hidden', borderWidth: 2, borderColor: C.skyDeep }}>
            {Array.from({ length: 10 }, (_, j) => <View key={j} style={{ height: 20 * s, backgroundColor: C.sky, borderBottomWidth: j < 9 ? 1 : 0, borderColor: '#fff' }} />)}
          </View>
        ))}
        <View style={{ width: 20 * s }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 130 * s, gap: 6 * s }}>
          {Array.from({ length: show.ones }, (_, i) => <View key={'o' + i} style={{ width: 26 * s, height: 26 * s, borderRadius: 6 * s, backgroundColor: C.pink, borderWidth: 2, borderColor: C.pinkDeep }} />)}
        </View>
      </View>
    );
    case 'seq': return (
      <View style={{ flexDirection: 'row', gap: 14 * s }}>
        {show.seq.map((t, i) => <View key={i} style={{ width: 120 * s, height: 110 * s, borderRadius: 20 * s, alignItems: 'center', justifyContent: 'center', borderWidth: i === show.blank ? 4 * s : 0, borderStyle: 'dashed', borderColor: C.pink }}>
          <BubbleText text={i === show.blank ? '?' : t} size={60 * s} />
        </View>)}
      </View>
    );
    case 'coins': return <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 10 * s, maxWidth: 760 * s }}>{show.coins.map((c, i) => <CoinPic key={i} c={c} scale={1.7 * s} label={show.labels} />)}</View>;
    case 'clock': return <ClockPic h={show.h} size={260 * s} />;
    case 'sum': return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 * s }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 260 * s, justifyContent: 'center' }}>
          {Array.from({ length: show.a }, (_, i) => <Text key={i} style={{ fontSize: 46 * s, lineHeight: 56 * s, opacity: show.op === '-' && i >= show.a - show.b ? 0.25 : 1 }}>{show.e}</Text>)}
        </View>
        {show.op === '+' && <><BubbleText text="+" size={60 * s} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 260 * s, justifyContent: 'center' }}>
            {Array.from({ length: show.b }, (_, i) => <Text key={i} style={{ fontSize: 46 * s, lineHeight: 56 * s }}>{show.e}</Text>)}
          </View></>}
        <BubbleText text={`${show.a} ${show.op === '+' ? '+' : '-'} ${show.b} = ?`} size={48 * s} />
      </View>
    );
    case 'text': return <BubbleText text={show.t} size={80 * s} />;
    default: return null;
  }
}
function ChoicePic({ c, s }: { c: Choice; s: number }) {
  switch (c.k) {
    case 'num': return <BubbleText text={c.n + (c.suffix ?? '')} size={56 * s} />;
    case 'text': return <Text style={{ fontFamily: F.read, fontSize: 40 * s, color: C.ink }}>{c.t}</Text>;
    case 'emoji': return <Text style={{ fontSize: 84 * s, lineHeight: 104 * s }}>{c.e}</Text>;
    case 'coin': return <CoinPic c={c.c} scale={1.35 * s} />;
    case 'clock': return <ClockPic h={c.h} size={110 * s} />;
    case 'frac': return <FracPic parts={c.parts} size={120 * s} />;
    case 'bar': return <View style={{ width: 200 * s * c.len, height: 26 * s, borderRadius: 13 * s, backgroundColor: C.coral, borderWidth: 3, borderColor: C.coralDeep }} />;
  }
}

export default function MathQuiz({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = MATH2_LEVELS[level - 10];
  const [round, setRound] = useState(0);
  const items = useMemo<QuizItem[]>(() => [...reviewFor('math').map(r => r.item).filter((x: any) => x && x.choices && x.show), ...L.make()], [round]);
  const [pos, setPos] = useState(0);
  const [got, setGot] = useState(false);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const posRef = useRef(0); posRef.current = pos;
  const it = items[pos];

  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => { setGot(false); setMiss(0); setHint(''); setBusy(false); const t = setTimeout(() => sayAll(it.voice), pos === 0 ? 600 : 150); return () => clearTimeout(t); }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('math', level, stars) }); return; }
    setPos(pos + 1);
  };
  const pick = async (i: number) => {
    if (busy || got) return;
    setBusy(true);
    try {
      if (i === it.answer) {
        setGot(true); setFire(f => f + 1); setHint('');
        if (miss === 0) clearReview('math', it.key);
        const here = pos;
        await sayAll([...it.say[i], praiseKey(pos)]);
        if (posRef.current === here) { await wait(450); if (posRef.current === here) next(); }
      } else {
        shake(); setMiss(m => m + 1); setMistakes(m => m + 1); recordMiss('math', it.key, it);
        setHint('Look again, you can do it!');
        await sayAll([...it.say[i], 'g_again', ...it.voice]);
      }
    } catch {} finally { setBusy(false); }
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.math} title="Math" onHome={onHome}><LevelDone section="math" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  return (
    <Screen bg={BG.math} title="Math" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      <View style={{ flex: 1, paddingLeft: 190 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 880 * s, minHeight: 300 * s, marginTop: 16 * s, alignItems: 'center', justifyContent: 'center', padding: 20 * s }}>
              <View style={{ position: 'absolute', left: 14 * s, top: 12 * s }}>
                <Btn3D onPress={() => sayAll(it.voice)} color="#fff" shade="#d7b6e6" w={74 * s} h={70 * s} round><Speaker size={38 * s} /></Btn3D>
              </View>
              {it.show.k === 'none' ? <BubbleText text="?" size={110 * s} /> : <ShowPic show={it.show} s={s} />}
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 16 * s, left: 190 * s, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 22 * s }}>
          {it.choices.map((c, i) => (
            <Btn3D key={pos + '-' + i} onPress={() => pick(i)} color={C.cream} shade="#e3b8d4" w={230 * s} h={160 * s} radius={34 * s}>
              <ChoicePic c={c} s={s} />
            </Btn3D>
          ))}
          {miss >= 2 && !got && <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={96 * s} h={96 * s} round><Text style={{ fontFamily: F.bubble, fontSize: 46 * s, color: C.lavender }}>{'>'}</Text></Btn3D>}
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.coral} pose={got ? 'cheer' : 'stand'} width={190 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
