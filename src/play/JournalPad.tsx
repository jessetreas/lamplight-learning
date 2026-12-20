// Journal writing: a page of school lines for real composition. Children write with a pencil or
// finger, or switch to the keyboard (older grades type longer pieces). Nothing is marked wrong;
// the page is saved to the portfolio that grown-ups see in reports.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { C, F } from '../ui/theme';
import { Btn3D, Card, useScale } from '../ui/Kit';
import { Speaker, Undo } from '../ui/Icons';
import { useWorld } from '../ui/worldArt';
import type { Item } from '../core/types';
import { Stroke, pathLen } from '../draw/recognize';
import { say, sayAll } from '../core/voice';
import { activeChild, addJournal } from '../core/profile';
import { InkPath, InkTip, PEN_LINE, TIP_TEXT, inkSize, penOn, useInk } from '../ink/Ink';
import { Hint } from '../screens/common';

type JournalItem = Extract<Item, { k: 'journal' }>;
const pack = (st: Stroke) => st.filter((_, i) => i % 2 === 0 || i === st.length - 1).map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ');
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export default function JournalPad({ it, onRight }: { it: JournalItem; onRight: (after?: string[]) => void; onWrong: (after?: string[]) => void; miss: number; got: boolean; busy: boolean }) {
  const s = useScale();
  const { p } = useWorld();
  const grade = activeChild()?.grade ?? 0;
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [saved, setSaved] = useState(false);
  const onTip = (t: InkTip) => { setHint(t === 'light' ? 'Light touch, like a feather.' : 'Pinch, rest, and tip it back.'); say(TIP_TEXT[t]); };
  const ink = useInk({ enabled: !typing && !saved, onStroke: st => setStrokes(c => [...c, st]), onTip });
  const lines = it.lines ?? (grade < 2 ? 2 : grade < 4 ? 4 : 6);
  // line spacing: big for little ones, school-paper size with a pencil
  const [penLines, setPenLines] = useState(ink.pen);
  useEffect(() => { setPenLines(penOn()); }, [it]);
  const U = useMemo(() => {
    if (!size.h) return 0;
    const fit = (size.h - 40 * s) / (lines * 1.55);
    return Math.min(fit, penLines ? PEN_LINE[grade] * 0.75 : 200);
  }, [size, lines, penLines, grade]);
  const minWords = it.minWords ?? [3, 5, 8, 15, 25, 40][grade];

  useEffect(() => { const t = setTimeout(() => sayAll([it.say]), 300); return () => clearTimeout(t); }, [it]);

  const inkLen = strokes.reduce((t, st) => t + pathLen(st), 0);
  // enough handwriting: roughly the ink of the expected words at this letter size
  const enoughInk = U > 0 && inkLen > minWords * U * 2.2;
  const enough = typing ? words(text) >= minWords : enoughInk;

  const finish = async () => {
    if (saved) return;
    if (!enough) {
      setHint(typing ? `Write at least ${minWords} words.` : 'Keep writing a little more.');
      await say(typing ? `Write at least ${minWords} words. You can do it!` : 'Keep going. Write a little more!');
      return;
    }
    setSaved(true);
    addJournal({ prompt: it.prompt, subject: 'writing', text: typing ? text.trim() : undefined, ink: typing ? undefined : strokes.map(pack), w: Math.round(size.w), h: Math.round(size.h) });
    onRight(['I saved your writing for your grown-up to see.']);
  };

  const iw = inkSize(U || 120, ink.pen) * 0.85;
  const top = 26 * s;
  return (
    <View style={{ flex: 1, paddingLeft: 170 * s, paddingTop: 10 * s, paddingBottom: 6 * s, gap: 10 * s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 * s, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 28 * s, paddingVertical: 12 * s, paddingHorizontal: 18 * s }}>
        <Btn3D onPress={() => say(it.say)} color="#fff" shade={p.soft} w={66 * s} h={62 * s} round><Speaker size={34 * s} color={p.deep} /></Btn3D>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.read, fontSize: 26 * s, lineHeight: 34 * s, color: p.ink }}>{it.prompt}</Text>
          {!!it.ideas?.length && <Text style={{ fontFamily: F.round, fontSize: 19 * s, color: '#8d80a8', marginTop: 4 * s }}>Ideas: {it.ideas.join(' · ')}</Text>}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 * s, alignItems: 'center' }}>
          {!typing && <Btn3D onPress={() => setStrokes(c => c.slice(0, -1))} color="#fff" shade="#d7b6e6" w={62 * s} h={62 * s} round disabled={!strokes.length || saved}><Undo size={30 * s} /></Btn3D>}
          <Btn3D onPress={finish} color={enough ? C.gold : '#efe9f6'} shade={enough ? C.goldDeep : '#d7cfe4'} w={140 * s} h={62 * s} disabled={saved}>
            <Text style={{ fontFamily: F.bubble, fontSize: 24 * s, color: enough ? '#fff' : '#a99bc4' }}>{saved ? 'Saved!' : 'I\'m done'}</Text>
          </Btn3D>
        </View>
        {grade >= 2 && (
          <Pressable onPress={() => setTyping(t => !t)} style={{ paddingVertical: 10 * s, paddingHorizontal: 16 * s, borderRadius: 999, backgroundColor: typing ? p.main : '#f1ecf8' }}>
            <Text style={{ fontFamily: F.bubble, fontSize: 19 * s, color: typing ? '#fff' : p.deep }}>{typing ? '✏️ Write' : '⌨️ Type'}</Text>
          </Pressable>
        )}
      </View>
      <Card style={{ flex: 1, backgroundColor: '#fff', overflow: 'hidden' }}>
        {typing ? (
          <TextInput value={text} onChangeText={setText} multiline autoFocus autoCorrect={false} spellCheck={false}
            placeholder="Start writing here..." placeholderTextColor="#b9b0cc"
            style={{ flex: 1, fontFamily: F.read, fontSize: 30 * s, lineHeight: 46 * s, color: C.ink, padding: 24 * s, textAlignVertical: 'top' }} />
        ) : (
          <ink.Detector gesture={ink.gesture}>
            <View style={{ flex: 1 }} onLayout={e => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
              {U > 0 && (
                <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
                  {Array.from({ length: lines }, (_, i) => {
                    const y0 = top + i * U * 1.55;
                    return (
                      <React.Fragment key={i}>
                        <Line x1={0} x2={size.w} y1={y0} y2={y0} stroke="#cfe1ff" strokeWidth={2} />
                        <Line x1={0} x2={size.w} y1={y0 + U * 0.5} y2={y0 + U * 0.5} stroke="#cfe1ff" strokeWidth={2} strokeDasharray="10 10" />
                        <Line x1={0} x2={size.w} y1={y0 + U} y2={y0 + U} stroke="#ffb1cc" strokeWidth={3} />
                      </React.Fragment>
                    );
                  })}
                  {strokes.map((st, i) => <InkPath key={i} stroke={st} size={iw} color={p.main} pen={ink.pen} />)}
                  {ink.live.length > 0 && <InkPath stroke={ink.live} size={iw} color={p.main} pen={ink.pen} done={false} />}
                </Svg>
              )}
            </View>
          </ink.Detector>
        )}
        <View style={{ position: 'absolute', left: 20 * s, bottom: 12 * s }}><Hint text={hint} /></View>
      </Card>
    </View>
  );
}
