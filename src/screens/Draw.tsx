import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Screen, useScale } from '../ui/Kit';
import { Crown, Speaker, Star, Undo } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import { DRAW_LEVELS2 as DRAW_LEVELS } from '../data/more';
import { Item, Stroke, judgeStep } from '../draw/recognize';
import { say, sayAll, stopVoice } from '../voice';
import { finishLevel, starsFor } from '../store';
import { LevelDone } from './common';

const INKS = ['#ff5fa2', '#a67cf0', '#3fcf9a', '#5ab8ff', '#ff8a6b', '#e0a100'];
const toPath = (st: Stroke) => st.length ? 'M' + st.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') : '';

export default function Draw({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = DRAW_LEVELS[level];
  const [round, setRound] = useState(0);
  const [mi, setMi] = useState(0);        // mission index
  const [step, setStep] = useState(0);    // step inside mission
  const [kept, setKept] = useState<{ d: string; c: string }[]>([]); // finished steps' ink
  const [cur, setCur] = useState<{ pts: Stroke; c: string }[]>([]); // this step's strokes
  const [live, setLive] = useState<Stroke>([]);
  const [ink, setInk] = useState(0);
  const [busy, setBusy] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const items = useRef<(Item | undefined)[]>([]);
  const liveRef = useRef<Stroke>([]);
  const inkRef = useRef(0); inkRef.current = ink;
  const busyRef = useRef(false); busyRef.current = busy;
  const M = L.missions[mi];
  const mission = M.steps;
  const memory = !!M.memory;
  const st = mission[step];
  const [size, setSize] = useState({ w: 0, h: 0 });
  // a memory picture gives every step first; the speaker repeats them all
  const tell = (k: number) => (L.missions[k].memory ? sayAll(['d2_listen_all', ...L.missions[k].steps.map(x => x.voice)]) : say(L.missions[k].steps[0].voice));
  const replay = () => (memory ? sayAll(mission.map(x => x.voice)) : say(st.voice));

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !busyRef.current,
    onMoveShouldSetPanResponder: () => !busyRef.current,
    onPanResponderGrant: e => { liveRef.current = [{ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }]; setLive(liveRef.current); },
    onPanResponderMove: e => {
      const p = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
      const l = liveRef.current[liveRef.current.length - 1];
      if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 2) { liveRef.current = [...liveRef.current, p]; setLive(liveRef.current); }
    },
    onPanResponderRelease: () => {
      const pts = liveRef.current; liveRef.current = []; setLive([]);
      if (pts.length > 1) setCur(c => [...c, { pts, c: INKS[inkRef.current] }]);
    },
    onPanResponderTerminationRequest: () => false,
    // if iPadOS takes the touch away, drop the half-drawn line so the screen never stays stuck
    onPanResponderTerminate: () => { liveRef.current = []; setLive([]); },
  })).current;

  const intro = useRef(true);
  useEffect(() => {
    setMi(0); setStep(0); setKept([]); setCur([]); setMistakes(0); setDone(null); items.current = [];
    (async () => { if (intro.current) { intro.current = false; await say('d_intro'); } await tell(0); })();
    return () => stopVoice();
  }, [round]);

  const check = async () => {
    if (busy) return;
    setBusy(true);
    try {
    const v = judgeStep(st, cur.map(c => c.pts), items.current, { w: size.w, h: size.h, inks: cur.map(c => INKS.indexOf(c.c)) });
    if (v.ok) {
      items.current[step] = v.item;
      setKept(k => [...k, ...cur.map(c => ({ d: toPath(c.pts), c: c.c }))]);
      setCur([]);
      setFire(f => f + 1);
      if (step + 1 < mission.length) {
        await say('d_perfect');
        setStep(step + 1);
        if (!memory) await sayAll(['d_listen', mission[step + 1].voice]);
      } else if (mi + 1 < L.missions.length) {
        await say('d_alldone');
        setMi(mi + 1); setStep(0); setKept([]); items.current = [];
        await tell(mi + 1);
      } else {
        await say('d_alldone');
        const total = L.missions.reduce((t, m) => t + m.steps.length, 0);
        const stars = starsFor(mistakes, total);
        setDone({ stars, opened: finishLevel('draw', level, stars) });
      }
    } else {
      setMistakes(m => m + 1);
      const why = v.why;
      await say(why === 'wrong color' ? 'd2_wrong_color' : why === 'wrong place' ? 'd2_wrong_place' : why.startsWith('not big') || why.startsWith('not small') ? 'd2_wrong_size' : why.startsWith('drew') ? 'd2_wrong_count' : 'd_retry');
      setCur([]);
      await say(st.voice);
    }
    } catch {} finally { setBusy(false); }
  };
  // developer mode: jump to the next step or mission without drawing
  const skip = () => {
    stopVoice(); setBusy(false); setCur([]);
    if (step + 1 < mission.length) { setStep(step + 1); if (!memory) say(mission[step + 1].voice); }
    else if (mi + 1 < L.missions.length) { setMi(mi + 1); setStep(0); setKept([]); items.current = []; tell(mi + 1); }
    else setDone({ stars: 3, opened: finishLevel('draw', level, 3) });
  };

  if (done) return <Screen bg={BG.draw} title="Listen & Draw" onHome={onHome}><LevelDone section="draw" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  return (
    <Screen bg={BG.draw} title="Listen & Draw" onHome={onHome} onSkip={skip}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 16 * s, paddingBottom: 16 * s }}>
        <View style={{ width: 200 * s, gap: 10 * s, paddingTop: 6 * s }}>
          <Text style={{ fontFamily: F.bubble, fontSize: 20 * s, color: '#fff' }}>Picture {mi + 1} of {L.missions.length}</Text>
          {mission.map((m, i) => (
            <View key={i} style={{ backgroundColor: i === step ? C.gold : i < step ? '#fff' : 'rgba(255,255,255,0.55)', borderRadius: 22 * s, borderWidth: 4 * s, borderColor: '#fff', paddingVertical: 8 * s, paddingHorizontal: 10 * s, flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
              {i < step ? <Star size={26 * s} /> : i === step ? <Speaker size={26 * s} color={C.plum} /> : <View style={{ width: 26 * s }} />}
              {/* steps ahead stay hidden so she has to listen, not read ahead */}
              <Text style={{ fontFamily: F.round, fontSize: 19 * s, color: C.ink, flex: 1 }}>{i < step || (i === step && !memory) ? m.label : memory ? 'Remember!' : '...'}</Text>
            </View>
          ))}
          <View style={{ flex: 1 }} />
          <View pointerEvents="none" style={{ marginLeft: -10 * s }}><Princess look={PRINCESSES.luna} pose={fire % 2 ? 'cheer' : 'stand'} width={150 * s} /></View>
        </View>
        <Card style={{ flex: 1, backgroundColor: '#fff', overflow: 'hidden' }}>
          <View testID="canvas" style={{ flex: 1 }} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} {...pan.panHandlers}>
            <Svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
              {kept.map((k, i) => <Path key={'k' + i} d={k.d} stroke={k.c} strokeWidth={10 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
              {cur.map((c, i) => <Path key={'c' + i} d={toPath(c.pts)} stroke={c.c} strokeWidth={10 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
              {live.length > 1 && <Path d={toPath(live)} stroke={INKS[ink]} strokeWidth={10 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          </View>
          <View style={{ position: 'absolute', left: 22 * s, bottom: 18 * s, flexDirection: 'row', gap: 12 * s }}>
            {INKS.map((c, i) => (
              <View key={c} onTouchEnd={() => setInk(i)} style={{ width: 54 * s, height: 54 * s, borderRadius: 27 * s, backgroundColor: c, borderWidth: 5 * s, borderColor: i === ink ? C.plum : '#fff' }} />
            ))}
          </View>
          <View style={{ position: 'absolute', right: 22 * s, bottom: 18 * s, flexDirection: 'row', gap: 16 * s, alignItems: 'flex-end' }}>
            <Btn3D onPress={replay} color="#fff" shade="#d7b6e6" w={84 * s} h={84 * s} round disabled={busy}><Speaker size={42 * s} /></Btn3D>
            <Btn3D onPress={() => setCur(c => c.slice(0, -1))} color="#fff" shade="#d7b6e6" w={84 * s} h={84 * s} round disabled={busy || !cur.length}><Undo size={42 * s} /></Btn3D>
            <Btn3D onPress={check} color={C.gold} shade={C.goldDeep} w={124 * s} h={124 * s} round disabled={busy || !cur.length}><Crown size={64 * s} /></Btn3D>
          </View>
        </Card>
      </View>
      <Burst fire={fire} />
    </Screen>
  );
}
