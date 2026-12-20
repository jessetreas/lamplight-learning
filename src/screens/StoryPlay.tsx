// A Bible story in two parts.
// 1. Listen (or, from 3rd grade, read): Jessica tells the story, lighting up each picture as she tells that part.
// 2. Order: the pictures are mixed up at the bottom. She drags each one up to its number.
//    A quick tap (no drag) reads that picture's sentence again.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, PanResponder, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { Btn3D, useScale } from '../ui/Kit';
import { Speaker } from '../ui/Icons';
import BubbleText from '../ui/BubbleText';
import type { Story } from '../data/bible';
import { say, sayAll, stopVoice } from '../voice';

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

type Props = { story: Story; onDone: (mistakes: number) => void; onMiss: () => void; /** false: the child reads each part and taps Next (3rd grade up) */ aloud?: boolean };

export default function StoryPlay({ story, onDone, onMiss, aloud = true }: Props) {
  const s = useScale();
  const n = story.steps.length;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [phase, setPhase] = useState<'listen' | 'order'>('listen');
  const [lit, setLit] = useState(-1);
  const [placed, setPlaced] = useState<boolean[]>(() => story.steps.map(() => false));
  const mistakes = useRef(0);
  const alive = useRef(true);
  // never start a new order the same way as the story
  const order = useMemo(() => { let o = shuffle(story.steps.map((_, i) => i)); for (let t = 0; t < 5 && o.every((v, i) => v === i); t++) o = shuffle(o); return o; }, [story]);

  const tell = async () => {
    setPhase('listen');
    await say(story.intro);
    for (let i = 0; i < n; i++) { if (!alive.current) return; setLit(i); await say(story.steps[i].tellVoice); }
    if (!alive.current) return;
    setLit(-1); setPhase('order');
    await say('bi_drag');
  };
  // self-read: show one part at a time; the child taps Next when done
  const readNext = () => {
    stopVoice();
    if (lit < n - 1) setLit(lit + 1);
    else { setLit(-1); setPhase('order'); say('bi_drag'); }
  };
  const start = () => (aloud ? tell() : (setPhase('listen'), setLit(0), say('Read the story. Tap Next after each part.')));
  useEffect(() => { alive.current = true; const t = setTimeout(start, 500); return () => { alive.current = false; clearTimeout(t); stopVoice(); }; }, [story]);

  /* ---------- layout, in pixels of this area ---------- */
  const gap = 18 * s;
  const cardW = box.w ? Math.min(220 * s, (box.w - gap * (n - 1) - 8 * s) / n) : 0;
  const cardH = Math.min(230 * s, cardW * 1.05 + 40 * s);
  const rowW = n * cardW + (n - 1) * gap;
  const left = (box.w - rowW) / 2;
  const slotX = (i: number) => left + i * (cardW + gap);
  const slotY = 0;
  const tileW = Math.min(cardW * 0.82, 170 * s);
  const tileY = box.h - tileW - 6 * s;
  const tileX = (k: number) => left + k * (cardW + gap) + (cardW - tileW) / 2;

  const onLayout = (e: LayoutChangeEvent) => { const { width, height } = e.nativeEvent.layout; setBox({ w: width, h: height }); };

  const drop = (step: number, cx: number, cy: number): boolean => {
    let hit = -1;
    for (let i = 0; i < n; i++) {
      const x = slotX(i), pad = 24 * s;
      if (cx > x - pad && cx < x + cardW + pad && cy > slotY - pad && cy < slotY + cardH + pad * 2) { hit = i; break; }
    }
    if (hit < 0 || placed[hit]) return false;        // empty space or a filled spot: just goes back
    if (hit === step && !placed[step]) {
      const next = placed.map((p, i) => (i === step ? true : p));
      setPlaced(next);
      (async () => {
        await say(story.steps[step].voice);
        if (alive.current && next.every(Boolean)) onDone(mistakes.current);
      })();
      return true;
    }
    mistakes.current++; onMiss();
    sayAll(['bi_notthere', story.steps[step].voice]);
    return false;
  };

  return (
    <View style={{ flex: 1 }} onLayout={onLayout}>
      {box.w > 0 && (
        <>
          {/* top row: the story pictures while she listens, numbered spots while she orders */}
          {story.steps.map((st, i) => {
            const showPic = phase === 'listen' || placed[i];
            const on = phase === 'listen' && lit === i;
            return (
              <View key={'slot' + i} style={{
                position: 'absolute', left: slotX(i), top: slotY, width: cardW, height: cardH, borderRadius: 26 * s,
                backgroundColor: showPic ? '#fffaf3' : 'rgba(255,255,255,0.55)', borderWidth: (on ? 7 : 4) * s,
                borderStyle: showPic ? 'solid' : 'dashed', borderColor: on ? C.gold : placed[i] ? C.mint : C.lavender,
                alignItems: 'center', justifyContent: 'center', padding: 8 * s, transform: [{ scale: on ? 1.06 : 1 }],
                opacity: phase === 'listen' && lit >= 0 && !on ? 0.55 : 1,
              }}>
                {showPic ? <>
                  <Text style={{ fontSize: cardW * 0.36, lineHeight: cardW * 0.46 }}>{st.e}</Text>
                  <Text numberOfLines={3} style={{ fontFamily: F.round, fontSize: Math.max(15 * s, cardW * 0.085), lineHeight: Math.max(19 * s, cardW * 0.105), color: C.ink, textAlign: 'center' }}>{st.cap}</Text>
                </> : <BubbleText text={String(i + 1)} size={cardW * 0.34} />}
              </View>
            );
          })}

          {/* what Jessica is saying right now, so the picture has words with it */}
          {phase === 'listen' && lit >= 0 && (
            <View style={{ position: 'absolute', left: left, width: rowW, top: cardH + 26 * s, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 26 * s, padding: 18 * s }}>
              <Text style={{ fontFamily: F.read, fontSize: 30 * s, lineHeight: 42 * s, color: C.ink, textAlign: 'center' }}>{story.steps[lit].tell}</Text>
            </View>
          )}

          {/* reading it themselves: hear this part, or go on */}
          {!aloud && phase === 'listen' && lit >= 0 && (
            <View style={{ position: 'absolute', left, width: rowW, bottom: 6 * s, flexDirection: 'row', justifyContent: 'center', gap: 20 * s }}>
              <Btn3D onPress={() => { stopVoice(); say(story.steps[lit].tellVoice); }} color="#fff" shade="#d7b6e6" w={230 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 25 * s, color: C.ink }}>🔊 Read it to me</Text></Btn3D>
              <Btn3D onPress={readNext} color={C.gold} shade={C.goldDeep} w={200 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: '#fff' }}>{lit < n - 1 ? 'Next ›' : 'Done ›'}</Text></Btn3D>
            </View>
          )}

          {/* bottom row: mixed-up pictures to drag */}
          {phase === 'order' && order.map((step, k) => placed[step] ? null : (
            <DragTile key={'tile' + step} e={story.steps[step].e} x={tileX(k)} y={tileY} size={tileW}
              onTap={() => say(story.steps[step].voice)} onDrop={(cx, cy) => drop(step, cx, cy)} />
          ))}

          {/* hear the whole story again */}
          {phase === 'order' && (
            <View style={{ position: 'absolute', right: 0, top: cardH + 30 * s }}>
              <Btn3D onPress={() => { stopVoice(); aloud ? tell() : (setPhase('listen'), setLit(0)); }} color="#fff" shade="#d7b6e6" w={74 * s} h={70 * s} round><Speaker size={38 * s} /></Btn3D>
            </View>
          )}
        </>
      )}
    </View>
  );
}

function DragTile({ e, x, y, size, onTap, onDrop }: { e: string; x: number; y: number; size: number; onTap: () => void; onDrop: (cx: number, cy: number) => boolean }) {
  const s = useScale();
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [held, setHeld] = useState(false);
  const cb = useRef({ onTap, onDrop, x, y, size }); cb.current = { onTap, onDrop, x, y, size };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => setHeld(true),
    onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, g) => {
      setHeld(false);
      const c = cb.current;
      if (Math.abs(g.dx) < 10 && Math.abs(g.dy) < 10) { pos.setValue({ x: 0, y: 0 }); c.onTap(); return; }
      const ok = c.onDrop(c.x + g.dx + c.size / 2, c.y + g.dy + c.size / 2);
      if (!ok) Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false, friction: 6 }).start();
    },
    onPanResponderTerminate: () => { setHeld(false); Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start(); },
  })).current;
  return (
    <Animated.View {...pan.panHandlers} style={{
      position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 30 * s, backgroundColor: C.cream,
      borderBottomWidth: 8 * s, borderColor: '#e3b8d4', alignItems: 'center', justifyContent: 'center', zIndex: held ? 50 : 1,
      transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: held ? 1.08 : 1 }],
      shadowColor: '#000', shadowOpacity: held ? 0.25 : 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    }}>
      <Text style={{ fontSize: size * 0.55, lineHeight: size * 0.7 }}>{e}</Text>
    </Animated.View>
  );
}
