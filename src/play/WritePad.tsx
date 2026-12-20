// Handwriting inside a lesson: trace, fade or write letters, words and sentences on school lines,
// in print or cursive, with a finger or Apple Pencil. Plays as one item in the Runner, so a
// week can mix handwriting with lessons and questions.
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { Btn3D, Card, useScale } from '../ui/Kit';
import { Crown, Speaker, Undo } from '../ui/Icons';
import { useWorld } from '../ui/worldArt';
import type { Item } from '../core/types';
import { glyph, glyphBox, tracedOk, writtenOk } from '../draw/letters';
import { cursiveOk, cursiveWord } from '../draw/cursive';
import { Pt, Stroke } from '../draw/recognize';
import { say, sayAll } from '../core/voice';
import { activeChild } from '../core/profile';
import { InkPath, InkTip, PEN_LINE, TIP_TEXT, inkSize, penOn, useInk } from '../ink/Ink';
import { Hint } from '../screens/common';

export type WriteItem = Extract<Item, { k: 'write' }>;
type Cell = { ch: string; x0: number; x1: number; map: (p: Pt) => Pt; top?: number };
const toPath = (st: Stroke) => st.length === 1 ? `M${st[0].x} ${st[0].y} L${st[0].x + 0.5} ${st[0].y + 0.5}` : 'M' + st.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');

/** Lay one line of print or cursive out on the writing lines. */
export function layoutLine(it: WriteItem, w: number, h: number, pen: boolean) {
  const grade = activeChild()?.grade ?? 0;
  if (it.cursive) {
    // phrases break onto two lines so letters stay big enough to form well
    const target = Math.min(h * 0.3, pen ? PEN_LINE[grade] * 0.95 : Infinity);
    const maxUnits = (w * 0.86) / target;
    const words = it.text.split(' ');
    const lines: string[] = [];
    for (const wd of words) {
      const cur = lines[lines.length - 1];
      if (cur && lines.length && cursiveWord(cur + ' ' + wd).w <= maxUnits) lines[lines.length - 1] = cur + ' ' + wd;
      else if (cur === undefined || lines.length < 2) lines.push(wd);
      else lines[lines.length - 1] = cur + ' ' + wd;
    }
    const widest = Math.max(...lines.map(l => cursiveWord(l).w));
    const U = Math.min(target, (w * 0.86) / widest, (h * 0.78) / (lines.length * 1.75));
    const top0 = h * 0.24 + (h * 0.7 - lines.length * 1.75 * U) * 0.3;
    const cells: Cell[] = lines.map((ln, i) => {
      const cw = cursiveWord(ln), top = top0 + i * 1.75 * U, left = w * 0.09 - cw.x * U;
      return { ch: ln, x0: 0, x1: w, map: (p: Pt) => ({ x: left + p.x * U, y: top + p.y * U }), top } as Cell;
    });
    return { U, top: top0, cells };
  }
  const chars = it.text.split('');
  const units = chars.map(c => (c === ' ' ? 0.45 : Math.max(glyphBox(c).w, 0.32) + 0.38));
  const total = units.reduce((a, b) => a + b, 0);
  const U = Math.min(h * 0.5, (w * 0.92) / total, pen ? PEN_LINE[grade] : Infinity);
  const top = h * 0.3 + (h * 0.5 - U) * 0.3;
  let x = (w - total * U) / 2;
  const cells: Cell[] = [];
  chars.forEach((ch, i) => {
    const cw = units[i] * U, x0 = x; x += cw;
    if (ch === ' ') return;
    const gb = glyphBox(ch), left = x0 + (cw - gb.w * U) / 2;
    cells.push({ ch, x0, x1: x0 + cw, map: (p: Pt) => ({ x: left + (p.x - gb.x) * U, y: top + p.y * U }) });
  });
  return { U, top, cells };
}

export default function WritePad({ it, onRight, onWrong, miss, got }: { it: WriteItem; onRight: (after?: string[]) => void; onWrong: (after?: string[]) => void; miss: number; got: boolean; busy: boolean }) {
  const s = useScale();
  const { p } = useWorld();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [badCells, setBadCells] = useState<number[]>([]);
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const onTip = (t: InkTip) => { setHint(t === 'light' ? 'Light touch, like a feather.' : 'Pinch, rest, and tip it back.'); say(TIP_TEXT[t]); };
  const ink = useInk({ enabled: !busy && !got, onStroke: st => setStrokes(c => [...c, st]), onTip });
  // the lines change size for a pencil only between items, never under a word being written
  const [penLines, setPenLines] = useState(ink.pen);
  useEffect(() => { setPenLines(penOn()); }, [it]);
  const layout = useMemo(() => (size.w ? layoutLine(it, size.w, size.h, penLines) : null), [size, it, penLines]);
  const guideOf = (ch: string) => (it.cursive ? cursiveWord(ch).strokes : glyph(ch));

  useEffect(() => {
    setStrokes([]); setBadCells([]); setHint(''); setBusy(false);
    const t = setTimeout(() => (it.mode === 'trace' ? sayAll([it.say, 'Start at the green dot.']) : say(it.say)), 300);
    return () => clearTimeout(t);
  }, [it]);

  const cellOf = (st: Stroke) => {
    if (!layout) return 0;
    if (it.cursive) {
      const cy = st.reduce((t, q) => t + q.y, 0) / st.length;
      let bi = 0, bd = Infinity;
      layout.cells.forEach((c, i) => { const d = Math.abs((c.top ?? layout.top) + layout.U * 0.6 - cy); if (d < bd) { bd = d; bi = i; } });
      return bi;
    }
    const cx = st.reduce((t, q) => t + q.x, 0) / st.length;
    let best = 0, bd = Infinity;
    layout.cells.forEach((c, i) => { const d = Math.abs((c.x0 + c.x1) / 2 - cx); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const check = async () => {
    if (busy || got || !layout || !strokes.length) return;
    setBusy(true);
    const bad: number[] = [];
    layout.cells.forEach((c, i) => {
      const mine = strokes.filter(st => cellOf(st) === i);
      if (!mine.length) { bad.push(i); return; }
      if (it.cursive) { if (!cursiveOk(mine, c.ch, c.map, layout.U, it.mode).ok) bad.push(i); return; }
      const traced = () => tracedOk(mine, c.ch, c.map, layout.U).ok;
      const written = () => writtenOk(mine, c.ch);
      // strokes and punctuation have no shape to recognize: they are checked against the guide
      const sym = !/[A-Za-z0-9]/.test(c.ch);
      const ok = it.mode === 'trace' || sym ? traced() : it.mode === 'fade' ? traced() || written() : written();
      if (!ok) bad.push(i);
    });
    if (!bad.length) { setHint(''); onRight(); return; }
    setBadCells(bad);
    setHint(it.mode === 'trace' ? 'Follow the dots. Start at the green dot!' : it.cursive ? 'Keep your letters joined and on the lines.' : 'Try it one more time!');
    await onWrong([it.mode === 'trace' ? 'Follow the dots, nice and neat.' : 'Try it one more time.', it.say]);
    setStrokes(st => st.filter(x => !bad.includes(cellOf(x))));
    setBadCells([]);
    setBusy(false);
  };

  const sw = Math.max(ink.pen ? 5 : 8, (layout?.U ?? 200) * (it.cursive ? 0.045 : 0.06));
  const inkW = inkSize(layout?.U ?? 200, ink.pen);
  return (
    <View style={{ flex: 1, paddingLeft: 200 * s, paddingTop: 12 * s, paddingBottom: 6 * s }}>
      <Card style={{ flex: 1, backgroundColor: '#fff', overflow: 'hidden' }}>
        <ink.Detector gesture={ink.gesture}>
          <View style={{ flex: 1 }} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
            {layout && (
              <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
                {/* writing lines: top, dashed middle, base, and a faint line below for tails */}
                {(it.cursive ? layout.cells.map(c => c.top ?? layout.top) : [layout.top]).map((t0, li) => (
                  <React.Fragment key={'ln' + li}>
                    <Line x1={0} x2={size.w} y1={t0} y2={t0} stroke="#9ec9ff" strokeWidth={3} />
                    <Line x1={0} x2={size.w} y1={t0 + layout.U * 0.5} y2={t0 + layout.U * 0.5} stroke="#9ec9ff" strokeWidth={3} strokeDasharray="14 12" />
                    <Line x1={0} x2={size.w} y1={t0 + layout.U} y2={t0 + layout.U} stroke="#ff8fb8" strokeWidth={4} />
                    <Line x1={0} x2={size.w} y1={t0 + layout.U * 1.45} y2={t0 + layout.U * 1.45} stroke="#e6ddf0" strokeWidth={2} />
                  </React.Fragment>
                ))}
                {/* the model to copy, above the lines, when writing on her own */}
                {it.mode === 'free' && it.show && (() => {
                  if (it.cursive) {
                    const cw = cursiveWord(it.text), mU = Math.min(layout.top * 0.62, (size.w * 0.5) / cw.w), mx = 28 - cw.x * mU;
                    return cw.strokes.map((st, k) => <Path key={'m' + k} d={toPath(st.map(q => ({ x: mx + q.x * mU, y: 4 + q.y * mU * 0.7 })))} stroke={C.plum} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />);
                  }
                  return <SvgText x={28} y={layout.top * 0.7} fontSize={Math.min(layout.top * 0.6, 48)} fontFamily={F.read} fill={C.plum} textAnchor="start" opacity={0.85}>{it.text}</SvgText>;
                })()}
                {layout.cells.map((c, i) => (
                  <React.Fragment key={'c' + i}>
                    {(badCells.includes(i) || got) && <Rect x={c.x0 + 4} y={(c.top ?? layout.top) - layout.U * 0.1} width={c.x1 - c.x0 - 8} height={layout.U * 1.6} rx={18} fill={got ? 'rgba(63,207,154,0.14)' : 'rgba(255,95,162,0.14)'} />}
                    {it.mode !== 'free' && guideOf(c.ch).map((st, k) => {
                      const pts = st.map(c.map);
                      return <Path key={k} d={toPath(pts.length > 1 ? pts : [pts[0], pts[0]])} stroke={C.lavender} strokeWidth={sw * 0.8} strokeDasharray={`${sw * 0.2} ${sw * 1.1}`} strokeLinecap="round" fill="none" opacity={it.mode === 'trace' ? 0.85 : it.cursive ? 0.32 : 0.22} />;
                    })}
                    {it.mode !== 'free' && (() => {
                      // where each stroke's number goes: at its start, or a little way along it when an earlier
                      // stroke starts at the same spot (A, B, D, E, a, d...), so "1" is never hidden under "2"
                      const list = guideOf(c.ch).slice(0, it.cursive ? 1 : undefined);
                      const spots: { x: number; y: number }[] = [];
                      list.forEach(st => {
                        const pts = st.map(c.map);
                        let q = pts[0];
                        if (spots.some(o => Math.hypot(o.x - q.x, o.y - q.y) < sw * 2.2)) {
                          let run = 0;
                          for (let j = 1; j < pts.length; j++) { run += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y); q = pts[j]; if (run > sw * 2.6) break; }
                        }
                        spots.push(q);
                      });
                      return list.map((st, k) => ({ st, k, q: spots[k] })).reverse();
                    })().map(({ k, q }) => {
                      return (
                        <React.Fragment key={'d' + k}>
                          <Circle cx={q.x} cy={q.y} r={sw * 0.95} fill={k === 0 ? C.mint : '#7fd8b6'} />
                          {it.mode === 'trace' && guideOf(c.ch).length > 1 && <SvgText x={q.x} y={q.y + sw * 0.45} fontSize={sw * 1.25} fontWeight="bold" fill="#fff" textAnchor="middle">{k + 1}</SvgText>}
                        </React.Fragment>
                      );
                    })}
                  </React.Fragment>
                ))}
                {strokes.map((st, i) => <InkPath key={'s' + i} stroke={st} size={inkW} color={p.main} pen={ink.pen} />)}
                {ink.live.length > 0 && <InkPath stroke={ink.live} size={inkW} color={p.main} pen={ink.pen} done={false} />}
              </Svg>
            )}
          </View>
        </ink.Detector>
        <View style={{ position: 'absolute', left: 20 * s, bottom: 14 * s }}><Hint text={hint} /></View>
        <View style={{ position: 'absolute', right: 18 * s, top: 14 * s, flexDirection: 'row', gap: 12 * s, alignItems: 'flex-start' }}>
          <Btn3D onPress={() => say(it.say)} color="#fff" shade="#d7b6e6" w={80 * s} h={80 * s} round disabled={busy}><Speaker size={40 * s} /></Btn3D>
          <Btn3D onPress={() => setStrokes(c => c.slice(0, -1))} color="#fff" shade="#d7b6e6" w={80 * s} h={80 * s} round disabled={busy || !strokes.length}><Undo size={40 * s} /></Btn3D>
          <Btn3D onPress={check} color={C.gold} shade={C.goldDeep} w={112 * s} h={112 * s} round disabled={busy || got || !strokes.length}><Crown size={58 * s} /></Btn3D>
        </View>
      </Card>
    </View>
  );
}
