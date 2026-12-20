import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { Btn3D, Burst, Card, ProgressBar, useScale } from '../ui/Kit';
import { Crown, Speaker, Undo } from '../ui/Icons';
import { Frame } from '../ui/Frame';
import { useWorld } from '../ui/worldArt';
import type { Item, Level } from '../core/types';
import { glyph, glyphBox, tracedOk, writtenOk } from '../draw/letters';
import { Pt, Stroke } from '../draw/recognize';
import { say, sayAll, stopVoice } from '../voice';
import { clearReview, finishLevel, recordMiss, reviewFor, starsFor } from '../core/profile';
import { Hint } from './common';
import { LevelDone, PRAISE } from '../play/Runner';
type WriteItem = Extract<Item, { k: 'write' }>;
const praiseKey = (n: number) => PRAISE[n % PRAISE.length];

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const toPath = (st: Stroke) => st.length === 1 ? `M${st[0].x} ${st[0].y} L${st[0].x + 0.5} ${st[0].y + 0.5}` : 'M' + st.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');

type Cell = { ch: string; x0: number; x1: number; map: (p: Pt) => Pt };

export default function Write({ courseId, level, title, onBack, onHome }: { courseId: string; level: Level; title: string; onBack: () => void; onHome: () => void }) {
  const s = useScale();
  const { p } = useWorld();
  const [round, setRound] = useState(0);
  const items = useMemo<WriteItem[]>(() => [...reviewFor(courseId).map(r => r.item), ...level.make()].filter((i: any) => i.k === 'write') as WriteItem[], [round]);
  const [pos, setPos] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [live, setLive] = useState<Stroke>([]);
  const [badCells, setBadCells] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [busy, setBusy] = useState(false);
  const [good, setGood] = useState(false);
  const [done, setDone] = useState<null | { stars: number; passed: boolean }>(null);
  const liveRef = useRef<Stroke>([]);
  const busyRef = useRef(false); busyRef.current = busy;
  const posRef = useRef(0); posRef.current = pos;
  const it = items[pos];

  // Writing lines and one cell per character, sized to fit the page.
  const layout = useMemo(() => {
    const { w, h } = size;
    if (!w) return null;
    const chars = it.text.split('');
    const units = chars.map(c => Math.max(glyphBox(c).w, 0.32) + 0.38);
    const total = units.reduce((a, b) => a + b, 0);
    const U = Math.min(h * 0.5, (w * 0.92) / total);
    const top = h * 0.12 + (h * 0.5 - U) * 0.35;
    let x = (w - total * U) / 2;
    const cells: Cell[] = chars.map((ch, i) => {
      const gb = glyphBox(ch), x0 = x, cw = units[i] * U;
      const left = x0 + (cw - gb.w * U) / 2;
      x += cw;
      return { ch, x0, x1: x0 + cw, map: (p: Pt) => ({ x: left + (p.x - gb.x) * U, y: top + p.y * U }) };
    });
    return { U, top, cells };
  }, [size, it]);

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !busyRef.current,
    onMoveShouldSetPanResponder: () => !busyRef.current,
    onPanResponderGrant: e => { liveRef.current = [{ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }]; setLive(liveRef.current); },
    onPanResponderMove: e => {
      const p = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
      const l = liveRef.current[liveRef.current.length - 1];
      if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 2) { liveRef.current = [...liveRef.current, p]; setLive(liveRef.current); }
    },
    onPanResponderRelease: () => { const pts = liveRef.current; liveRef.current = []; setLive([]); if (pts.length) setStrokes(c => [...c, pts]); },
    onPanResponderTerminationRequest: () => false,
    // if iPadOS takes the touch away, drop the half-drawn line so the screen never stays stuck
    onPanResponderTerminate: () => { liveRef.current = []; setLive([]); },
  })).current;

  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => {
    setStrokes([]); setBadCells([]); setMiss(0); setHint(''); setBusy(false); setGood(false);
    const first = pos === 0 && round === 0;
    const t = setTimeout(() => (it.mode !== 'free' && first ? sayAll([it.say, 'Start at the green dot.']) : say(it.say)), first ? 700 : 150);
    return () => clearTimeout(t);
  }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, passed: finishLevel(level.id, stars).passed }); return; }
    setPos(pos + 1);
  };
  const cellOf = (st: Stroke) => {
    if (!layout) return 0;
    const cx = st.reduce((t, p) => t + p.x, 0) / st.length;
    let best = 0, bd = Infinity;
    layout.cells.forEach((c, i) => { const d = Math.abs((c.x0 + c.x1) / 2 - cx); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const check = async () => {
    if (busy || !layout || !strokes.length) return;
    setBusy(true);
    const bad: number[] = [];
    layout.cells.forEach((c, i) => {
      const mine = strokes.filter(st => cellOf(st) === i);
      if (!mine.length) { bad.push(i); return; }
      const traced = () => tracedOk(mine, c.ch, c.map, layout.U).ok;
      const written = () => writtenOk(mine, c.ch);
      const ok = it.mode === 'trace' ? traced() : it.mode === 'fade' ? traced() || written() : written();
      if (!ok) bad.push(i);
    });
    if (!bad.length) {
      setGood(true); setFire(f => f + 1); setHint('');
      if (miss === 0) clearReview(courseId, it.text + it.mode);
      const here = pos;
      await say(praiseKey(pos));
      if (posRef.current === here) { await wait(500); if (posRef.current === here) next(); }
      return;
    }
    setBadCells(bad); setMiss(m => m + 1); setMistakes(m => m + 1); recordMiss(courseId, it.text + it.mode, it, level.id.split(':')[0]);
    setHint(it.mode === 'trace' ? 'Follow the dots. Start at the green dot!' : 'Try it one more time!');
    await sayAll([it.mode === 'trace' ? 'Follow the dots, nice and neat.' : 'Try it one more time.', it.say]);
    setStrokes(st => st.filter(x => !bad.includes(cellOf(x))));
    setBadCells([]);
    setBusy(false);
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Frame title={title} onHome={onHome}><LevelDone stars={done.stars} passed={done.passed} onAgain={() => setRound(r => r + 1)} onBack={onBack} /></Frame>;

  const sw = Math.max(8, (layout?.U ?? 200) * 0.06);
  return (
    <Frame title={title} onHome={onHome} onSkip={skip} guide={false} cheer={fire}>
      <ProgressBar value={pos / items.length} />
      <Card style={{ flex: 1, marginTop: 12 * s, marginBottom: 14 * s, backgroundColor: '#fff', overflow: 'hidden' }}>
        <View style={{ flex: 1 }} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} {...pan.panHandlers}>
          {layout && (
            <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
              {/* writing lines: top, dashed middle, base, and a faint line below for tails */}
              <Line x1={0} x2={size.w} y1={layout.top} y2={layout.top} stroke="#9ec9ff" strokeWidth={3} />
              <Line x1={0} x2={size.w} y1={layout.top + layout.U * 0.5} y2={layout.top + layout.U * 0.5} stroke="#9ec9ff" strokeWidth={3} strokeDasharray="14 12" />
              <Line x1={0} x2={size.w} y1={layout.top + layout.U} y2={layout.top + layout.U} stroke="#ff8fb8" strokeWidth={4} />
              <Line x1={0} x2={size.w} y1={layout.top + layout.U * 1.4} y2={layout.top + layout.U * 1.4} stroke="#e6ddf0" strokeWidth={2} />
              {layout.cells.map((c, i) => (
                <React.Fragment key={'c' + i}>
                  {(badCells.includes(i) || good) && <Rect x={c.x0 + 4} y={layout.top - layout.U * 0.1} width={c.x1 - c.x0 - 8} height={layout.U * 1.55} rx={18} fill={good ? 'rgba(63,207,154,0.14)' : 'rgba(255,95,162,0.14)'} />}
                  {it.mode === 'free' && layout.cells.length > 1 && <Rect x={c.x0 + 6} y={layout.top - layout.U * 0.08} width={c.x1 - c.x0 - 12} height={layout.U * 1.5} rx={16} fill="none" stroke="#efe6f6" strokeWidth={3} />}
                  {it.mode !== 'free' && glyph(c.ch).map((st, k) => {
                    const pts = st.map(c.map);
                    return <Path key={k} d={toPath(pts.length > 1 ? pts : [pts[0], pts[0]])} stroke={C.lavender} strokeWidth={sw * 0.8} strokeDasharray={`${sw * 0.2} ${sw * 1.1}`} strokeLinecap="round" fill="none" opacity={it.mode === 'trace' ? 0.85 : 0.22} />;
                  })}
                  {it.mode !== 'free' && glyph(c.ch).map((st, k) => {
                    const p = c.map(st[0]);
                    return (
                      <React.Fragment key={'d' + k}>
                        <Circle cx={p.x} cy={p.y} r={sw * 0.95} fill={k === 0 ? C.mint : '#7fd8b6'} />
                        {it.mode === 'trace' && glyph(c.ch).length > 1 && <SvgText x={p.x} y={p.y + sw * 0.45} fontSize={sw * 1.25} fontWeight="bold" fill="#fff" textAnchor="middle">{k + 1}</SvgText>}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              ))}
              {strokes.map((st, i) => <Path key={'s' + i} d={toPath(st)} stroke={p.main} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
              {live.length > 0 && <Path d={toPath(live)} stroke={p.main} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
        </View>
        <View style={{ position: 'absolute', left: 20 * s, bottom: 14 * s }}><Hint text={hint} /></View>
        <View style={{ position: 'absolute', right: 20 * s, bottom: 16 * s, flexDirection: 'row', gap: 14 * s, alignItems: 'flex-end' }}>
          <Btn3D onPress={() => say(it.say)} color="#fff" shade="#d7b6e6" w={84 * s} h={84 * s} round disabled={busy}><Speaker size={42 * s} /></Btn3D>
          <Btn3D onPress={() => setStrokes(c => c.slice(0, -1))} color="#fff" shade="#d7b6e6" w={84 * s} h={84 * s} round disabled={busy || !strokes.length}><Undo size={42 * s} /></Btn3D>
          {miss >= 2 && <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={84 * s} h={84 * s} round><Text style={{ fontFamily: F.bubble, fontSize: 42 * s, color: C.lavender }}>{'>'}</Text></Btn3D>}
          <Btn3D onPress={check} color={C.gold} shade={C.goldDeep} w={118 * s} h={118 * s} round disabled={busy || !strokes.length}><Crown size={62 * s} /></Btn3D>
        </View>
      </Card>
      <Burst fire={fire} />
    </Frame>
  );
}
