import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { InkPath, InkStroke, inkSize, useInk } from '../ink/Ink';
import Svg, { Path } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { Btn3D, Burst, Card, useScale } from '../ui/Kit';
import { Crown, Speaker, Star, Undo } from '../ui/Icons';
import { Frame, Guide } from '../ui/Frame';
import { Item, Stroke, judgeStep } from '../draw/recognize';
import { say, sayAll, stopVoice } from '../voice';
import { finishLevel, starsFor } from '../core/profile';
import { LevelDone } from '../play/Runner';
import type { Level } from '../core/types';

const INKS = ['#ff5fa2', '#a67cf0', '#3fcf9a', '#5ab8ff', '#ff8a6b', '#e0a100'];
const toPath = (st: Stroke) => st.length ? 'M' + st.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') : '';

export default function Draw({ level, title, onBack, onHome }: { courseId: string; level: Level; title: string; onBack: () => void; onHome: () => void }) {
  const s = useScale();
  const [round, setRound] = useState(0);
  const L = React.useMemo(() => ({ missions: level.make().map((i: any) => i.mission) as { steps: any[]; memory?: boolean }[] }), [round]);
  const [mi, setMi] = useState(0);        // mission index
  const [step, setStep] = useState(0);    // step inside mission
  const [kept, setKept] = useState<{ pts: InkStroke; c: string }[]>([]); // finished steps' ink
  const [cur, setCur] = useState<{ pts: Stroke; c: string }[]>([]); // this step's strokes
  const [ink, setInk] = useState(0);
  const [busy, setBusy] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; passed: boolean }>(null);
  const items = useRef<(Item | undefined)[]>([]);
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

  const pen = useInk({ enabled: !busy, onStroke: pts => { if (pts.length > 1) setCur(c => [...c, { pts, c: INKS[inkRef.current] }]); } });

  const intro = useRef(true);
  useEffect(() => {
    setMi(0); setStep(0); setKept([]); setCur([]); setMistakes(0); setDone(null); items.current = [];
    (async () => { if (intro.current) { intro.current = false; await say('d_intro'); } await tell(0); })();
    return () => stopVoice();
  }, [round]);

  /**
   * Match what she drew to this step and, if she kept going, the steps after it: a memory picture is
   * often drawn all at once. Strokes are split in the order she drew them; the split that finishes the
   * most steps and uses every stroke wins.
   */
  const solve = (strokes: Stroke[], inks: number[]) => {
    const ctxOf = (a: number, b: number) => ({ w: size.w, h: size.h, inks: inks.slice(a, b) });
    let best: { items: Item[]; ends: number[] } | null = null;
    const go = (si: number, from: number, got: Item[], ends: number[], its: (Item | undefined)[]) => {
      if (from === strokes.length) { if (got.length && (!best || got.length > best.items.length)) best = { items: got, ends }; return; }
      if (si >= mission.length) return;
      for (let k = from + 1; k <= strokes.length; k++) {
        const v = judgeStep(mission[si], strokes.slice(from, k), its, ctxOf(from, k));
        if (v.ok) { const next = [...its]; next[si] = v.item; go(si + 1, k, [...got, v.item!], [...ends, k], next); }
      }
    };
    if (strokes.length <= 14) go(step, 0, [], [], items.current);
    return best as { items: Item[]; ends: number[] } | null;
  };

  const check = async () => {
    if (busy) return;
    setBusy(true);
    try {
    const strokes = cur.map(c => c.pts), inks = cur.map(c => INKS.indexOf(c.c));
    const multi = memory || cur.length > 1 ? solve(strokes, inks) : null;
    const v = multi ? { ok: true, item: multi.items[0], why: 'ok' } : judgeStep(st, strokes, items.current, { w: size.w, h: size.h, inks });
    if (v.ok) {
      const got = multi ? multi.items : [v.item!];
      got.forEach((it, i) => { items.current[step + i] = it; });
      const done = step + got.length;
      setKept(k => [...k, ...cur]);
      setCur([]);
      setFire(f => f + 1);
      if (done < mission.length) {
        await say('d_perfect');
        setStep(done);
        if (!memory) await sayAll(['d_listen', mission[done].voice]);
      } else if (mi + 1 < L.missions.length) {
        await say('d_alldone');
        setMi(mi + 1); setStep(0); setKept([]); items.current = [];
        await tell(mi + 1);
      } else {
        await say('d_alldone');
        const total = L.missions.reduce((t, m) => t + m.steps.length, 0);
        const stars = starsFor(mistakes, total);
        setDone({ stars, passed: finishLevel(level.id, stars).passed });
      }
    } else {
      setMistakes(m => m + 1);
      const why = v.why;
      await say(why === 'wrong color' ? 'd2_wrong_color' : why === 'wrong place' ? 'd2_wrong_place' : why.startsWith('not big') || why.startsWith('not small') ? 'd2_wrong_size' : why.startsWith('drew') ? 'd2_wrong_count' : 'd_retry');
      // keep her drawing on a memory picture: take back only the last stroke so she can fix it
      if (memory && cur.length > 1) setCur(c => c.slice(0, -1)); else setCur([]);
      await say(st.voice);
    }
    } catch {} finally { setBusy(false); }
  };
  // developer mode: jump to the next step or mission without drawing
  const skip = () => {
    stopVoice(); setBusy(false); setCur([]);
    if (step + 1 < mission.length) { setStep(step + 1); if (!memory) say(mission[step + 1].voice); }
    else if (mi + 1 < L.missions.length) { setMi(mi + 1); setStep(0); setKept([]); items.current = []; tell(mi + 1); }
    else setDone({ stars: 3, passed: finishLevel(level.id, 3).passed });
  };

  if (done) return <Frame title={title} onHome={onHome}><LevelDone stars={done.stars} passed={done.passed} onAgain={() => setRound(r => r + 1)} onBack={onBack} /></Frame>;

  return (
    <Frame title={title} onHome={onHome} onSkip={skip} guide={false}>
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
          <View style={{ height: 190 * s }}><Guide cheer={fire} height={180} /></View>
        </View>
        <Card style={{ flex: 1, backgroundColor: '#fff', overflow: 'hidden' }}>
          <pen.Detector gesture={pen.gesture}>
          <View testID="canvas" style={{ flex: 1 }} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
            <Svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0 }}>
              {kept.map((k, i) => <InkPath key={'k' + i} stroke={k.pts} size={inkSize(150 * s, pen.pen)} color={k.c} pen={pen.pen} />)}
              {cur.map((c, i) => <InkPath key={'c' + i} stroke={c.pts} size={inkSize(150 * s, pen.pen)} color={c.c} pen={pen.pen} />)}
              {pen.live.length > 1 && <InkPath stroke={pen.live} size={inkSize(150 * s, pen.pen)} color={INKS[ink]} pen={pen.pen} done={false} />}
            </Svg>
          </View>
          </pen.Detector>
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
    </Frame>
  );
}
