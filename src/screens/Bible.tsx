import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake } from '../ui/Kit';
import { Speaker } from '../ui/Icons';
import Princess, { PRINCESSES } from '../ui/Princess';
import BubbleText from '../ui/BubbleText';
import { BIBLE_LEVELS, BibleItem, Story, blankKey } from '../data/bible';
import { letterKey } from '../data/more';
import { say, sayAll, stopVoice } from '../voice';
import { clearReview, finishLevel, recordMiss, reviewFor, starsFor } from '../store';
import { Hint, LevelDone, praiseKey } from './common';
import StoryPlay from './StoryPlay';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const keyOf = (it: BibleItem) => it.type === 'story' ? 's' + it.s.name : it.type === 'sfill' ? 'f' + it.s.name : it.type === 'qa' ? 'q' + it.q.q : it.type + it.v.letter;
// practice items saved by an older version of the app may not match today's shapes; only keep ones that do
const usable = (it: any) => it && (it.type === 'fill' || it.type === 'order' || it.type === 'abc' || it.type === 'ref' || it.type === 'next' ? !!it.v?.gapVoice : it.type === 'qa' ? !!it.q?.voice && (!it.ctx || !!it.ctx.intro) : false);
const ABC_OF = (v: { letter: string }) => v.letter;

export default function Bible({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const L = BIBLE_LEVELS[level];
  const [round, setRound] = useState(0);
  const items = useMemo<BibleItem[]>(() => [...reviewFor('bible').map(r => r.item).filter(usable), ...L.make()], [round]);
  const [pos, setPos] = useState(0);
  const [step, setStep] = useState(0);          // parts placed so far (order / story)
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

  const ask = () => {
    switch (it.type) {
      case 'fill': return sayAll(['bi_fill', it.v.gapVoice, ...it.choices.map(blankKey)]);
      case 'ref': return sayAll(['bi_ref', it.v.textVoice]);
      case 'next': return sayAll(['bi_next', it.v.voice]);
      case 'order': return sayAll(['bi_order', it.v.voice]);
      case 'abc': return sayAll(['bi_abc', it.v.voice]);
      case 'story': return Promise.resolve();   // StoryPlay tells the story itself
      case 'sfill': return sayAll(['bi_sfill', it.s.blank.gapVoice, ...it.choices.map(blankKey)]);
      case 'qa': return sayAll([it.q.voice, ...it.choices.map(c => (c === it.q.a ? it.q.aKey : it.q.wKeys[it.q.wrong.indexOf(c)]))]);
    }
  };
  useEffect(() => { setPos(0); setMistakes(0); setDone(null); return () => stopVoice(); }, [round]);
  useEffect(() => { setStep(0); setGot(false); setMiss(0); setHint(''); setBusy(false); const t = setTimeout(() => (pos === 0 && round === 0 ? sayAll(['bi_intro']).then(ask) : ask()), pos === 0 ? 600 : 150); return () => clearTimeout(t); }, [pos, round]);

  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('bible', level, stars) }); return; }
    setPos(pos + 1);
  };
  const right = async (extra: string[] = []) => {
    setGot(true); setFire(f => f + 1); setHint(''); setBusy(true);
    if (miss === 0) clearReview('bible', keyOf(it));
    const here = pos;
    await sayAll([...extra, praiseKey(pos)]);
    if (posRef.current === here) { await wait(500); if (posRef.current === here) next(); }
  };
  const wrong = async (keys: string[]) => {
    shake(); setMiss(m => m + 1); setMistakes(m => m + 1); if (it.type !== 'sfill' && !(it.type === 'qa' && it.ctx)) recordMiss('bible', keyOf(it), it);
    setHint(it.type === 'story' ? 'What happened first?' : it.type === 'order' ? 'Say the verse out loud!' : 'Listen again!');
    setBusy(true); await sayAll(keys); setBusy(false);
  };
  const skip = () => { stopVoice(); setBusy(false); next(); };

  if (done) return <Screen bg={BG.bible} title="Bible" onHome={onHome}><LevelDone section="bible" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  const choiceBtn = (label: React.ReactNode, onPress: () => void, k: string, w = 230) => (
    <Btn3D key={k} onPress={() => (busy || got ? undefined : onPress())} color={C.cream} shade="#e3b8d4" w={w * s} h={110 * s} radius={30 * s}>{label}</Btn3D>
  );
  const verseText = (t: string, hideWord?: string) => {
    if (!hideWord || got) return t;
    const re = new RegExp(`\\b${hideWord}\\b`, 'i');
    return t.replace(re, '_____');
  };
  let body: React.ReactNode, bottom: React.ReactNode = null;
  if (it.type === 'fill' || it.type === 'abc') {
    body = (
      <>
        <Text style={{ fontFamily: F.read, fontSize: 40 * s, lineHeight: 56 * s, color: C.ink, textAlign: 'center' }}>{it.type === 'abc' && !got ? '"' + it.v.text.replace(/^\S+/, '___') + '"' : verseText(it.v.text, it.type === 'fill' ? it.v.blank : undefined)}</Text>
        <Text style={{ fontFamily: F.round, fontSize: 26 * s, color: C.plum, marginTop: 10 * s }}>{it.v.ref}</Text>
      </>
    );
    bottom = it.type === 'fill'
      ? it.choices.map(c => choiceBtn(<Text style={{ fontFamily: F.read, fontSize: 44 * s, color: C.ink }}>{c}</Text>, () => (c === it.v.blank ? right([it.v.voice]) : wrong([blankKey(c), 'g_again'])), c))
      : it.choices.map(c => choiceBtn(<BubbleText text={c} size={70 * s} />, () => (c === it.v.letter ? right([letterKey(c)]) : wrong([letterKey(c), 'g_again', it.v.voice])), c, 150));
  } else if (it.type === 'ref' || it.type === 'next') {
    const isRef = it.type === 'ref';
    const answer = isRef ? it.v : it.choices.find(c => c.letter === String.fromCharCode(it.v.letter.charCodeAt(0) + 1))!;
    body = (
      <>
        {!isRef && <BubbleText text={it.v.letter} size={64 * s} />}
        <Text style={{ fontFamily: F.read, fontSize: 38 * s, lineHeight: 54 * s, color: C.ink, textAlign: 'center' }}>{'"' + it.v.text + '"'}</Text>
        <Text style={{ fontFamily: F.round, fontSize: 26 * s, color: C.plum, marginTop: 10 * s }}>{isRef ? (got ? it.v.ref : '?') : it.v.ref}</Text>
      </>
    );
    bottom = it.choices.map(c => choiceBtn(
      isRef
        ? <Text style={{ fontFamily: F.read, fontSize: 30 * s, color: C.ink, textAlign: 'center', paddingHorizontal: 8 * s }}>{c.ref}</Text>
        : <View style={{ alignItems: 'center', paddingHorizontal: 8 * s }}><BubbleText text={ABC_OF(c)} size={46 * s} /><Text numberOfLines={1} style={{ fontFamily: F.read, fontSize: 20 * s, color: C.ink }}>{c.parts[0]}</Text></View>,
      () => (c === answer ? right([isRef ? c.refVoice : c.voice]) : wrong([isRef ? c.refVoice : letterKey(c.letter), 'g_again'])), c.letter, 270));
  } else if (it.type === 'order') {
    body = (
      <>
        <Text style={{ fontFamily: F.read, fontSize: 40 * s, lineHeight: 56 * s, color: C.ink, textAlign: 'center' }}>
          {it.v.parts.slice(0, step).join(' ')}{step < it.v.parts.length ? '  ...' : ''}
        </Text>
        <Text style={{ fontFamily: F.round, fontSize: 26 * s, color: C.plum, marginTop: 10 * s }}>{it.v.ref}</Text>
      </>
    );
    bottom = it.order.filter(i => i >= step).map(i => (
      <Pressable key={i} disabled={busy || got} onPress={async () => {
        if (i === step) {
          const ns = step + 1; setStep(ns);
          if (ns === it.v.parts.length) right([it.v.voice]); else say(it.v.partKeys[i]);
        } else wrong([it.v.partKeys[i], 'g_again']);
      }} style={{ maxWidth: 420 * s, minHeight: 96 * s, paddingHorizontal: 22 * s, borderRadius: 28 * s, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 7 * s, borderColor: '#e3b8d4' }}>
        <Text style={{ fontFamily: F.read, fontSize: 32 * s, color: C.ink, textAlign: 'center' }}>{it.v.parts[i]}</Text>
      </Pressable>
    ));
  } else if (it.type === 'story') {
    body = null;
  } else if (it.type === 'sfill') {
    const st = it.s.steps[it.s.blank.step];
    body = (
      <>
        <StoryStrip story={it.s} hi={it.s.blank.step} />
        <Text style={{ fontFamily: F.read, fontSize: 40 * s, lineHeight: 54 * s, color: C.ink, textAlign: 'center', marginTop: 12 * s }}>{verseText(st.cap, it.s.blank.word)}</Text>
      </>
    );
    bottom = it.choices.map(c => choiceBtn(<Text style={{ fontFamily: F.read, fontSize: 40 * s, color: C.ink }}>{c}</Text>,
      () => (c === it.s.blank.word ? right([st.voice]) : wrong([blankKey(c), 'g_again', it.s.blank.gapVoice])), c));
  } else {
    body = <>
      {it.ctx && <StoryStrip story={it.ctx} />}
      <Text style={{ fontFamily: F.read, fontSize: (it.ctx ? 44 : 52) * s, lineHeight: (it.ctx ? 58 : 68) * s, color: C.ink, textAlign: 'center', marginTop: it.ctx ? 12 * s : 0 }}>{it.q.q}</Text>
    </>;
    bottom = it.choices.map(c => choiceBtn(<Text style={{ fontFamily: F.read, fontSize: 28 * s, color: C.ink, textAlign: 'center', paddingHorizontal: 10 * s }}>{c}</Text>,
      () => (c === it.q.a ? right([it.q.aKey]) : wrong([it.q.wKeys[it.q.wrong.indexOf(c)], 'g_again', it.q.voice])), c, 260));
  }

  return (
    <Screen bg={BG.bible} title="Bible" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      {it.type === 'story' ? (
        <View style={{ flex: 1, paddingLeft: 200 * s, paddingTop: 16 * s, paddingBottom: 10 * s }}>
          <StoryPlay key={pos + '-' + round} story={it.s} onMiss={() => { shake(); setMistakes(m => m + 1); }} onDone={() => right([])} />
        </View>
      ) : (
      <View style={{ flex: 1, paddingLeft: 190 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 880 * s, minHeight: 300 * s, marginTop: 16 * s, alignItems: 'center', justifyContent: 'center', padding: 22 * s }}>
              <View style={{ position: 'absolute', left: 14 * s, top: 12 * s }}>
                <Btn3D onPress={ask} color="#fff" shade="#d7b6e6" w={74 * s} h={70 * s} round><Speaker size={38 * s} /></Btn3D>
              </View>
              {body}
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 16 * s, left: 190 * s, right: 0, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: 18 * s }}>
          {bottom}
          {miss >= 2 && !got && <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={96 * s} h={96 * s} round><Text style={{ fontFamily: F.bubble, fontSize: 46 * s, color: C.lavender }}>{'>'}</Text></Btn3D>}
        </View>
      </View>
      )}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.luna} pose={got ? 'cheer' : 'stand'} width={190 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}

/** The story's pictures in order, small, so questions about it have something to look at. */
function StoryStrip({ story, hi }: { story: Story; hi?: number }) {
  const s = useScale();
  const n = story.steps.length, gap = 12 * s;
  const w = Math.min(200 * s, (800 * s - gap * (n - 1)) / n);
  return (
    <View style={{ flexDirection: 'row', gap, justifyContent: 'center', marginTop: 8 * s }}>
      {story.steps.map((st, i) => (
        <View key={i} style={{ width: w, minHeight: 150 * s, borderRadius: 20 * s, borderWidth: 3 * s, borderColor: i === hi ? C.gold : C.lavender, backgroundColor: '#fffaf3', alignItems: 'center', justifyContent: 'center', padding: 6 * s }}>
          <Text style={{ fontSize: 58 * s, lineHeight: 70 * s }}>{st.e}</Text>
          <Text numberOfLines={3} style={{ fontFamily: F.round, fontSize: 18 * s, lineHeight: 22 * s, color: C.ink, textAlign: 'center' }}>{st.cap}</Text>
        </View>
      ))}
    </View>
  );
}
