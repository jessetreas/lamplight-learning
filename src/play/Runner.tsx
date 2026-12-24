// Plays one level: a list of items, one at a time, with a progress bar, a shake for a miss,
// a cheer for a right answer, and stars at the end. A level is only passed (and the next one
// opened) with 2 or 3 stars, so the child has to really know it before moving on.
import { gradeFor } from '../paths/plan';
import { shownText } from './shown';
import { passTestOut, TEST_PASS } from '../paths/testOut';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { F } from '../ui/theme';
import { Btn3D, Burst, Pop, ProgressBar, useScale, useShake } from '../ui/Kit';
import { Arrow, Speaker, Star } from '../ui/Icons';
import { Frame } from '../ui/Frame';
import { useWorld } from '../ui/worldArt';
import { VisualView } from './Visual';
import StoryPlay from '../screens/StoryPlay';
import WritePad from './WritePad';
import JournalPad from './JournalPad';
import { MicRow } from '../screens/common';
import type { Item, Level } from '../core/types';
import { activeChild, clearReview, finishLevel, PASS, recordMiss, reviewFor, starsFor } from '../core/profile';
import { helpId, nextWay, skillOf, teachForItem, usedHelp } from '../skills/help';
import { say, sayAll, stopVoice } from '../core/voice';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
export const PRAISE = ['Great job!', "That's right!", 'You got it!', 'Wonderful!', 'Way to go!', 'Excellent!', 'Super!', 'Nice work!'];
export const TRY = ['Not quite. Try again!', 'Almost. Try once more!', 'Hmm, look again.'];
const keyOf = (it: Item) => JSON.stringify(it).slice(0, 160);
/** Web preview only: ?preview&item=N opens the station at item N, for checking screens. */
const devItem = () => { try { const q = typeof window !== 'undefined' && (window as any).location ? new URLSearchParams((window as any).location.search) : null; return q?.has('preview') ? Number(q.get('item') ?? 0) : 0; } catch { return 0; } };
/** The name as the voice says it on its own. */
/** Does Jessica read the story or passage aloud on her own? From 3rd grade the child reads it, unless they are learning it another way or a grown-up turned it on. */
export function readsAloud(courseId: string, levelId: string): boolean {
  const c = activeChild(); if (!c) return true;
  if (c.readAloud === 'always') return true;
  if (c.readAloud === 'never') return false;
  if (levelId.startsWith('help:')) return true;
  return gradeFor(c, courseId.replace(/^place-/, '') as any) < 3;
}
export const nameLine = (name: string) => name.trim() + '!';
/** "You did it! You earned three jewels!" with the number as a word, recorded whole for every world. */
export const praiseLine = (stars: number, treasure: string) => `You did it! You earned ${['zero', 'one', 'two', 'three'][Math.max(0, Math.min(3, stars))]} ${treasure}!`;

export default function Runner({ courseId, level, title, onBack, onHome, check, onNext }: {
  courseId: string; level: Level; title: string; onBack: () => void; onHome: () => void;
  /** open another station by id (used for "Learn it another way") */
  onNext?: (levelId: string) => void;
  /** placement check: one try per question, no stars, no review; reports each answer */
  check?: { onAnswer: (right: boolean) => void; onEnd: () => void };
}) {
  const s = useScale();
  const { p } = useWorld();
  const [round, setRound] = useState(0);
  const items = useMemo<Item[]>(() => {
    const made = level.make();
    // a couple of things missed on an earlier day come back first (not inside reading passages)
    const back = check || made.some(i => i.k === 'passage') ? [] : reviewFor(courseId).map(r => r.item as Item);
    // a lesson that teaches first (a story or a teaching card) keeps its teaching first; review comes after
    if (made.some(i => i.k === 'story' || i.k === 'teach')) return [...made, ...back];
    return [...back, ...made];
  }, [round]);
  const [pos, setPos] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [miss, setMiss] = useState(0);
  const [got, setGot] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cheer, setCheer] = useState(0);
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; passed: boolean; test?: boolean }>(null);
  const [passage, setPassage] = useState<Extract<Item, { k: 'passage' }> | null>(null);
  const [lookBack, setLookBack] = useState(false);
  const [showMe, setShowMe] = useState<Extract<Item, { k: 'teach' }> | null>(null);
  const { shake, style: shakeStyle } = useShake();
  const posRef = useRef(0); posRef.current = pos;
  const it = items[pos];
  ASK_QUIET = !!it && (courseId === 'reading' || courseId === 'place-reading' || ('passage' in it && !!(it as any).passage)) && !readsAloud(courseId, level.id) && shownText(it) === ((it as any).read ?? (it as any).say);

  useEffect(() => { setPos(round === 0 ? Math.min(devItem(), items.length - 1) : 0); setMistakes(0); setDone(null); setPassage(null); return () => stopVoice(); }, [round]);
  useEffect(() => {
    setMiss(0); setGot(false); setBusy(false);
    if (it?.k === 'passage') setPassage(it);
  }, [pos, round]);

  const scored = (i: Item) => i.k !== 'passage' && i.k !== 'teach' && i.k !== 'journal';
  const total = items.filter(scored).length;

  const next = () => {
    stopVoice();
    if (pos + 1 >= items.length) {
      if (check) return check.onEnd();
      const stars = starsFor(mistakes, total);
      if (level.id.startsWith('test:')) {
        const passed = total > 0 && (total - mistakes) / total >= TEST_PASS;
        if (passed) passTestOut(level.id);
        setDone({ stars, passed, test: true });
        return;
      }
      const r = finishLevel(level.id, stars);
      if (level.id.startsWith('help:')) usedHelp(skillOf(level.id), level.title.split(':')[0]);
      setDone({ stars, passed: r.passed });
      return;
    }
    setPos(pos + 1);
  };

  const right = async (after: string[] = []) => {
    if (got) return;
    if (check) { setGot(true); check.onAnswer(miss === 0); await sayAll(['Okay!']); return next(); }
    setGot(true); setBusy(true); setCheer(c => c + 1); setFire(f => f + 1);
    if (miss === 0) clearReview(courseId, keyOf(it));
    const here = pos;
    await sayAll([PRAISE[(pos + round) % PRAISE.length], ...after]);
    if (posRef.current === here) { await wait(350); if (posRef.current === here) next(); }
  };
  const wrong = async (after: string[] = []) => {
    if (check) { if (got) return; setGot(true); check.onAnswer(false); await sayAll(['Okay!']); return next(); }
    shake(); setMiss(m => m + 1); setMistakes(m => m + 1);
    if (it.k !== 'passage' && it.k !== 'story' && it.k !== 'journal') recordMiss(courseId, keyOf(it), it, level.id.split(':')[0]);
    await sayAll([TRY[miss % TRY.length], ...after]);
  };

  if (done) {
    const sk = skillOf(level.id), c = activeChild();
    const another = onNext && !done.passed && !level.id.startsWith('help:') && c ? () => onNext(helpId(sk)) : undefined;
    return <Frame title={title} onHome={onHome} cheer={done.passed ? 1 : 0}><LevelDone {...done} wayTitle={another && c ? nextWay(c, sk).title : undefined} onAnother={another} onAgain={() => setRound(r => r + 1)} onBack={onBack} /></Frame>;
  }
  if (!it) return <Frame title={title} onHome={onHome}><View /></Frame>;

  const common = { it, onRight: right, onWrong: wrong, miss, got, busy };
  let body: React.ReactNode = null;
  if (it.k === 'choice') body = <ChoiceItem {...common} it={it} onLook={it.passage && passage ? () => setLookBack(true) : undefined} />;
  else if (it.k === 'number') body = <NumberItem {...common} it={it} />;
  else if (it.k === 'tiles') body = <TilesItem {...common} it={it} />;
  else if (it.k === 'hunt') body = <HuntItem {...common} it={it} />;
  else if (it.k === 'speak') body = <SpeakItem {...common} it={it} next={next} />;
  else if (it.k === 'passage') body = <PassageItem it={it} onNext={next} aloud={readsAloud(courseId, level.id)} />;
  else if (it.k === 'teach') body = <TeachCard it={it} onDone={next} />;
  else if (it.k === 'write') body = <WritePad key={pos + '-' + round} {...common} it={it} />;
  else if (it.k === 'journal') body = <JournalPad key={pos + '-' + round} {...common} it={it} />;
  else if (it.k === 'story') body = (
    <View style={{ flex: 1, paddingLeft: 210 * s, paddingTop: 14 * s, paddingBottom: 8 * s }}>
      <StoryPlay key={pos + '-' + round} story={toStory(it)} aloud={readsAloud(courseId, level.id)} onMiss={() => { shake(); setMistakes(m => m + 1); }} onDone={() => right([])} />
    </View>
  );

  return (
    <Frame title={title} onHome={onHome} onSkip={() => { stopVoice(); next(); }} cheer={cheer}>
      <ProgressBar value={pos / items.length} />
      <Animated.View style={[{ flex: 1 }, shakeStyle]}>{body}</Animated.View>
      {miss >= 2 && !got && !check && it.k !== 'story' && it.k !== 'passage' && it.k !== 'teach' && teachForItem(level.id, it) && (
        <View style={{ position: 'absolute', right: 120 * s, bottom: 10 * s }}>
          <Btn3D onPress={() => setShowMe(teachForItem(level.id, it) as any)} color={p.main} shade={p.deep} w={190 * s} h={90 * s} radius={30 * s}><Text style={{ fontFamily: F.bubble, fontSize: 26 * s, color: '#fff' }}>💡 Show me</Text></Btn3D>
        </View>
      )}
      {miss >= 2 && !got && it.k !== 'story' && it.k !== 'passage' && it.k !== 'teach' && (
        <View style={{ position: 'absolute', right: 6 * s, bottom: 10 * s }}>
          <Btn3D onPress={next} color="#fff" shade={p.soft} w={96 * s} h={90 * s} round><Arrow size={46 * s} color={p.deep} /></Btn3D>
        </View>
      )}
      <Burst fire={fire} />
      <Modal visible={!!showMe} transparent animationType="fade" onRequestClose={() => setShowMe(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(20,10,40,0.45)', justifyContent: 'center' }}>
          {showMe && <TeachCard it={showMe} onDone={() => { stopVoice(); setShowMe(null); }} />}
        </View>
      </Modal>
      <Modal visible={lookBack} transparent animationType="fade" onRequestClose={() => setLookBack(false)}>
        <Pressable onPress={() => setLookBack(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' }}>
          {passage && <PassageCard it={passage} maxH={640 * s} />}
          <Text style={{ fontFamily: F.round, color: '#fff', fontSize: 22 * s, marginTop: 12 * s }}>Tap anywhere to go back to the question</Text>
        </Pressable>
      </Modal>
    </Frame>
  );
}

function toStory(it: Extract<Item, { k: 'story' }>) {
  return {
    name: it.title, intro: `Listen to the story of ${it.title}.`,
    steps: it.steps.map(st => ({ e: st.e, cap: st.cap, voice: st.cap, tell: st.tell, tellVoice: st.tell })),
    qs: [], blank: { step: 0, word: '', gapVoice: '' },
  } as any;
}

type P<T> = { it: T; onRight: (after?: string[]) => void; onWrong: (after?: string[]) => void; miss: number; got: boolean; busy: boolean };

/* ---------- the question card ---------- */
function Prompt({ text, visual, sayIt, children, onLook, fill }: { text?: string; visual?: Item extends any ? any : never; sayIt: string | string[]; children?: React.ReactNode; onLook?: () => void; /** take the width it is given (next to a keypad) */ fill?: boolean }) {
  const s = useScale();
  const { p } = useWorld();
  const long = (text?.length ?? 0) > 70;
  return (
    <Pop k={String(sayIt)}>
      <View style={{ width: fill ? undefined : 860 * s, alignSelf: fill ? 'stretch' : 'center', marginLeft: fill ? 0 : 120 * s, marginTop: 14 * s, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 40 * s, borderWidth: 6 * s, borderColor: '#fff', paddingVertical: 18 * s, paddingHorizontal: 26 * s, alignItems: 'center', gap: 14 * s, shadowColor: p.deep, shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 * s, alignSelf: 'stretch' }}>
          <Btn3D onPress={() => (Array.isArray(sayIt) ? sayAll(sayIt) : say(sayIt))} color="#fff" shade={p.soft} w={74 * s} h={68 * s} round><Speaker size={38 * s} color={p.deep} /></Btn3D>
          {!!text && <Text style={{ flex: 1, fontFamily: F.read, fontSize: (long ? 28 : 36) * s, lineHeight: (long ? 38 : 46) * s, color: p.ink }}>{text}</Text>}
          {onLook && <Btn3D onPress={onLook} color={p.accent} shade={p.deep} w={150 * s} h={64 * s}><Text style={{ fontFamily: F.bubble, color: '#fff', fontSize: 22 * s }}>📖 Look back</Text></Btn3D>}
        </View>
        {visual && <VisualView v={visual} />}
        {children}
      </View>
    </Pop>
  );
}

/** Reading from 3rd grade: the child reads the question; the speaker button still reads it on request. */
let ASK_QUIET = false;
function useAsk(text: string, dep: any) {
  useEffect(() => { if (ASK_QUIET) return; const t = setTimeout(() => say(text), 450); return () => clearTimeout(t); }, [dep]);
}


/* ---------- pick an answer ---------- */
function ChoiceItem({ it, onRight, onWrong, miss, got, busy, onLook }: P<Extract<Item, { k: 'choice' }>> & { onLook?: () => void }) {
  const s = useScale();
  const { p } = useWorld();
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => setPicked([]), [it]);
  useAsk(it.say, it);
  const tap = (i: number) => {
    if (got || picked.includes(i)) return;
    const c = it.choices[i];
    if (i === it.answer) onRight(it.why ? [it.why] : []);
    else { setPicked(x => [...x, i]); onWrong(miss >= 1 && it.why ? [it.why] : c.say ? [c.say] : []); }
  };
  const textOnly = it.choices.every(c => c.text && !c.visual);
  const longest = Math.max(...it.choices.map(c => (c.text ?? '').length));
  const stacked = textOnly && longest > 18;   // long answers go in a list, one per line
  const n = it.choices.length;
  // medium-length words: two per row so every word fits whole on one line
  const pairs = !stacked && n === 4 && longest > 8;
  const w = stacked ? 820 : pairs ? 400 : Math.min(260, (900 - 20 * (n - 1)) / n);
  const fit = (t: string) => Math.min(46, Math.max(20, (w - 34) / (Math.max(1, t.length) * 0.56)));
  return (
    <View style={{ flex: 1 }}>
      <Prompt text={shownText(it)} visual={it.visual} sayIt={it.say} onLook={onLook} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginLeft: 120 * s }}>
        <View style={{ flexDirection: stacked ? 'column' : 'row', flexWrap: 'wrap', justifyContent: 'center', maxWidth: pairs ? 880 * s : undefined, gap: (stacked ? 12 : 20) * s }}>
          {it.choices.map((c, i) => {
            const isAns = i === it.answer, show = (got && isAns) || (miss >= 2 && isAns), gone = picked.includes(i);
            return (
              <View key={i} style={{ opacity: gone ? 0.35 : 1, borderRadius: 34 * s, borderWidth: show ? 6 * s : 0, borderColor: '#ffd23f', padding: show ? 0 : 6 * s }}>
                <Btn3D onPress={() => tap(i)} color={show && got ? '#e9fbe9' : '#fff'} shade={p.soft} w={w * s} h={(stacked ? 74 : c.visual ? 160 : pairs ? 92 : 112) * s} radius={28 * s} disabled={busy && !got}>
                  {c.visual ? <VisualView v={c.visual} max={0.55} /> : (
                    <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.6} style={{ fontFamily: F.read, fontSize: (stacked ? 28 : fit(c.text ?? '')) * s, color: p.ink, textAlign: 'center', paddingHorizontal: 12 * s }}>{c.text}</Text>
                  )}
                </Btn3D>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/* ---------- type a number ---------- */
function NumberItem({ it, onRight, onWrong, miss, got, busy }: P<Extract<Item, { k: 'number' }>>) {
  const s = useScale();
  const { p } = useWorld();
  const [val, setVal] = useState('');
  useEffect(() => setVal(''), [it]);
  useAsk(it.say, it);
  const ans = String(it.answer);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ...(ans.includes('.') ? ['.'] : ans.includes('/') ? ['/'] : []), '0', '⌫'];
  const check = () => {
    if (!val || got) return;
    const same = val === ans || (Number(val) === Number(ans) && val.trim() !== '' && !isNaN(Number(ans)));
    if (same) onRight(it.why ? [it.why] : []);
    else { onWrong(miss >= 1 ? [`The answer is ${ans}.`] : []); setVal(''); }
  };
  return (
    <View style={{ flex: 1, flexDirection: 'row', marginLeft: 150 * s, marginRight: 8 * s, gap: 20 * s, alignItems: 'flex-start' }}>
      <View style={{ flex: 1 }}>
        <Prompt fill text={shownText(it)} visual={it.visual} sayIt={it.say}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 * s }}>
            <View style={{ minWidth: 220 * s, height: 96 * s, borderRadius: 24 * s, borderWidth: 5 * s, borderColor: got ? '#3fcf9a' : p.main, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 * s }}>
              <Text style={{ fontFamily: F.bubble, fontSize: 60 * s, color: p.ink }}>{got ? ans : val || ' '}</Text>
            </View>
            {!!it.unit && <Text style={{ fontFamily: F.round, fontSize: 32 * s, color: p.ink }}>{it.unit}</Text>}
          </View>
          {miss >= 2 && !got && <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: p.deep }}>The answer is {ans}</Text>}
        </Prompt>
      </View>
      <View style={{ width: 300 * s, flexDirection: 'row', flexWrap: 'wrap', gap: 10 * s, marginTop: 14 * s, justifyContent: 'center' }}>
        {keys.map(k => (
          <Btn3D key={k} onPress={() => (k === '⌫' ? setVal(v => v.slice(0, -1)) : setVal(v => (v.length < 7 ? v + k : v)))} color="#fff" shade={p.soft} w={86 * s} h={74 * s} radius={22 * s} disabled={busy}>
            <Text style={{ fontFamily: F.bubble, fontSize: 38 * s, color: p.ink }}>{k}</Text>
          </Btn3D>
        ))}
        <Btn3D onPress={check} color={p.main} shade={p.deep} w={278 * s} h={78 * s} radius={26 * s} disabled={busy || !val}>
          <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: '#fff' }}>Check ✓</Text>
        </Btn3D>
      </View>
    </View>
  );
}

/* ---------- put tiles in order ---------- */
function TilesItem({ it, onRight, onWrong, miss, got, busy }: P<Extract<Item, { k: 'tiles' }>>) {
  const s = useScale();
  const { p } = useWorld();
  const [used, setUsed] = useState<number[]>([]);
  useEffect(() => setUsed([]), [it]);
  useAsk(it.say, it);
  const filled = used.length;
  const words = it.answer.some(a => a.length > 2);
  const tap = (i: number) => {
    if (got || used.includes(i) || filled >= it.answer.length) return;
    if (it.tiles[i] === it.answer[filled]) {
      const nu = [...used, i]; setUsed(nu);
      if (nu.length === it.answer.length) onRight(it.hear ? [it.hear] : []);
      else if (!words) say(it.tiles[i]);
    } else onWrong(it.hear ? [it.hear] : []);
  };
  const glow = miss >= 2 ? it.tiles.findIndex((t, i) => !used.includes(i) && t === it.answer[filled]) : -1;
  const slot = words ? 0 : Math.min(120, 700 / Math.max(it.answer.length, 3));
  return (
    <View style={{ flex: 1 }}>
      <Prompt text={shownText(it)} visual={it.visual} sayIt={it.hear ? [it.say, it.hear] : it.say}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 * s, minHeight: 90 * s }}>
          {it.answer.map((a, i) => words ? (
            <View key={i} style={{ paddingHorizontal: 16 * s, height: 72 * s, minWidth: 90 * s, borderRadius: 18 * s, borderWidth: 4 * s, borderStyle: i < filled ? 'solid' : 'dashed', borderColor: i < filled ? '#3fcf9a' : p.main, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
              <Text style={{ fontFamily: F.read, fontSize: 32 * s, color: p.ink }}>{i < filled ? a : ''}</Text>
            </View>
          ) : (
            <View key={i} style={{ width: slot * s, height: slot * 1.15 * s, borderRadius: 18 * s, borderWidth: 4 * s, borderStyle: i < filled ? 'solid' : 'dashed', borderColor: i < filled ? '#3fcf9a' : i === filled ? p.main : '#cbd', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
              <Text style={{ fontFamily: F.read, fontSize: slot * 0.7 * s, color: p.ink }}>{i < filled ? a : ''}</Text>
            </View>
          ))}
        </View>
      </Prompt>
      <View style={{ flex: 1, justifyContent: 'center', marginLeft: 120 * s }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * s }}>
          {it.tiles.map((t, i) => (
            <View key={i} style={{ opacity: used.includes(i) ? 0.2 : 1, borderRadius: 28 * s, borderWidth: i === glow ? 5 * s : 0, borderColor: '#ffd23f', padding: i === glow ? 0 : 5 * s }}>
              <Btn3D onPress={() => tap(i)} color="#fff" shade={p.soft} w={(words ? Math.max(110, t.length * 22 + 40) : 100) * s} h={(words ? 80 : 100) * s} radius={24 * s} disabled={used.includes(i) || (busy && !got)}>
                <Text style={{ fontFamily: F.read, fontSize: (words ? 32 : 60) * s, color: p.ink }}>{t}</Text>
              </Btn3D>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------- tap every card that fits ---------- */
function HuntItem({ it, onRight, onWrong, got }: P<Extract<Item, { k: 'hunt' }>>) {
  const s = useScale();
  const { p } = useWorld();
  const [found, setFound] = useState<number[]>([]);
  const [bad, setBad] = useState<number[]>([]);
  useEffect(() => { setFound([]); setBad([]); }, [it]);
  useAsk(it.say, it);
  const need = it.cards.filter(c => c.yes).length;
  const tap = (i: number) => {
    if (got || found.includes(i) || bad.includes(i)) return;
    const c = it.cards[i];
    if (c.yes) { const f = [...found, i]; setFound(f); if (f.length === need) onRight([]); else say(c.name); }
    else { setBad(b => [...b, i]); onWrong([c.name]); }
  };
  return (
    <View style={{ flex: 1, marginLeft: 150 * s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 * s, marginTop: 10 * s }}>
        <Btn3D onPress={() => say(it.say)} color="#fff" shade={p.soft} w={74 * s} h={68 * s} round><Speaker size={38 * s} color={p.deep} /></Btn3D>
        <View style={{ backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 26 * s, paddingVertical: 8 * s }}><Text style={{ fontFamily: F.bubble, fontSize: 40 * s, color: p.ink }}>{it.label}</Text></View>
        <Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: '#fff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 4 }}>{found.length} / {need}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * s, marginTop: 16 * s }}>
        {it.cards.map((c, i) => { const word = /^[A-Za-z][A-Za-z' -]*$/.test(c.e); return (
          <Pressable key={i} onPress={() => tap(i)} style={{ width: (word ? 230 : 150) * s, height: (word ? 110 : 140) * s, paddingHorizontal: 10 * s, borderRadius: 26 * s, backgroundColor: found.includes(i) ? '#e4fbe9' : '#fff', borderWidth: 5 * s, borderColor: found.includes(i) ? '#3fcf9a' : bad.includes(i) ? '#ff8a8a' : '#fff', alignItems: 'center', justifyContent: 'center', opacity: bad.includes(i) ? 0.45 : 1 }}>
            {word
              ? <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={{ fontFamily: F.read, fontSize: Math.min(44, 300 / Math.max(4, c.e.length)) * s, color: p.ink }}>{c.e}</Text>
              : <Text style={{ fontSize: 70 * s }}>{c.e}</Text>}
          </Pressable>
        ); })}
      </View>
    </View>
  );
}

/* ---------- read it out loud ---------- */
function SpeakItem({ it, onRight, onWrong, got, busy, next }: P<Extract<Item, { k: 'speak' }>> & { next: () => void }) {
  const s = useScale();
  const { p } = useWorld();
  const [hint, setHint] = useState('');
  useEffect(() => { setHint(''); const t = setTimeout(() => say('Read this word.'), 450); return () => clearTimeout(t); }, [it]);
  const hl = it.sentence ? it.sentence.split(new RegExp(`(\\b${it.word}\\b)`, 'i')) : [];
  return (
    <View style={{ flex: 1, marginLeft: 150 * s, alignItems: 'center' }}>
      <Pop k={it.word}>
        <View style={{ width: 760 * s, marginTop: 20 * s, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 44 * s, paddingVertical: 24 * s, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.read, fontSize: 130 * s, lineHeight: 150 * s, color: p.ink }}>{it.word}</Text>
          {got && it.sentence && <Text style={{ fontFamily: F.read, fontSize: 34 * s, color: p.ink }}>{hl.map((t, i) => <Text key={i} style={t.toLowerCase() === it.word.toLowerCase() ? { backgroundColor: '#ffe680' } : undefined}>{t}</Text>)}</Text>}
        </View>
      </Pop>
      {!!hint && <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: p.ink, backgroundColor: '#fff', borderRadius: 20 * s, paddingHorizontal: 18 * s, paddingVertical: 6 * s, marginTop: 12 * s }}>{hint}</Text>}
      <View style={{ position: 'absolute', bottom: 20 * s, left: 0, right: 0 }}>
        <MicRow word={it.word} soundsLike={it.soundsLike ?? []} busy={busy} setHint={setHint} canNext={got}
          onReplay={() => sayAll([it.word, ...(it.sentence ? [it.sentence] : [])])} onNext={next}
          onHear={ok => (ok ? onRight([it.word, ...(it.sentence ? [it.sentence] : [])]) : onWrong([it.word]))} />
      </View>
    </View>
  );
}

/* ---------- reading passages ---------- */
export function PassageCard({ it, maxH }: { it: Extract<Item, { k: 'passage' }>; maxH: number }) {
  const s = useScale();
  const { p } = useWorld();
  return (
    <View style={{ width: 900 * s, maxHeight: maxH, backgroundColor: '#fffdf8', borderRadius: 36 * s, borderWidth: 6 * s, borderColor: '#fff', padding: 26 * s }}>
      <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: p.deep, marginBottom: 8 * s }}>{it.title}</Text>
      <ScrollView>
        <Text style={{ fontFamily: F.read, fontSize: 27 * s, lineHeight: 42 * s, color: p.ink }}>{it.text}</Text>
        {it.ref && <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: p.deep, marginTop: 8 * s }}>{it.ref}</Text>}
      </ScrollView>
    </View>
  );
}
function PassageItem({ it, onNext, aloud }: { it: Extract<Item, { k: 'passage' }>; onNext: () => void; aloud: boolean }) {
  const s = useScale();
  const { p } = useWorld();
  useEffect(() => { const t = setTimeout(() => (it.say && aloud ? sayAll(['Listen and read along.', it.title + '.', it.text]) : say('Read this carefully. Then tap I read it.')), 500); return () => { clearTimeout(t); }; }, [it]);
  return (
    <View style={{ flex: 1, marginLeft: 130 * s, alignItems: 'center', paddingTop: 12 * s }}>
      <PassageCard it={it} maxH={540 * s} />
      <View style={{ flexDirection: 'row', gap: 20 * s, marginTop: 14 * s }}>
        <Btn3D onPress={() => sayAll([it.title + '.', it.text])} color="#fff" shade={p.soft} w={240 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 26 * s, color: p.ink }}>🔊 Read it to me</Text></Btn3D>
        <Btn3D onPress={() => { stopVoice(); onNext(); }} color={p.main} shade={p.deep} w={240 * s} h={78 * s}><Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: '#fff' }}>I read it ›</Text></Btn3D>
      </View>
    </View>
  );
}

/* ---------- end of level ---------- */
export function LevelDone({ stars, passed, onAgain, onBack, onAnother, wayTitle, test }: { stars: number; passed: boolean; onAgain: () => void; onBack: () => void; onAnother?: () => void; wayTitle?: string; test?: boolean }) {
  const s = useScale();
  const { p, world } = useWorld();
  const [fire, setFire] = useState(0);
  useEffect(() => {
    setFire(1);
    const c = activeChild();
    (async () => {
      if (test) { await say(passed ? 'You tested out! The next week is open.' : 'Not yet. Keep going with this week’s lessons.'); return; }
      // her name first, then one whole recorded sentence, so it flows like Whitlee's Game
      if (passed) await sayAll([...(c ? [nameLine(c.name)] : []), praiseLine(stars, world.treasure)]);
      else await say(onAnother ? 'Good try! Let’s learn this another way. Tap the glowing button.' : 'Good try! Get two stars to open the next level. Let’s practice it again.');
    })();
    return () => stopVoice();
  }, []);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginLeft: 140 * s }}>
      <View style={{ width: 720 * s, paddingVertical: 30 * s, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: 44 * s }}>
        <Text style={{ fontFamily: F.bubble, fontSize: 64 * s, color: passed ? p.deep : p.ink }}>{passed ? (test ? 'Tested out!' : 'You did it!') : 'Good try!'}</Text>
        <View style={{ flexDirection: 'row', gap: 16 * s, marginTop: 10 * s }}>{[0, 1, 2].map(i => <Star key={i} size={84 * s} color={i < stars ? '#ffc93c' : '#e7e3ea'} />)}</View>
        <Text style={{ fontFamily: F.round, fontSize: 26 * s, color: p.ink, marginTop: 12 * s, textAlign: 'center', paddingHorizontal: 30 * s }}>
          {test ? (passed ? 'You tested out. The next week is open.' : 'Not yet. Keep going with this week’s lessons.') : passed ? `+${stars} ${world.treasure}  ${world.emoji}` : `Get ${PASS} stars to open the next level.`}
        </Text>
        {onAnother && (
          <View style={{ marginTop: 22 * s }}>
            <Btn3D onPress={onAnother} color={p.main} shade={p.deep} w={484 * s} h={96 * s}><Text style={{ fontFamily: F.bubble, fontSize: 32 * s, color: '#fff' }}>💡 {wayTitle ?? 'Learn it another way'}</Text></Btn3D>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 24 * s, marginTop: 24 * s }}>
          <Btn3D onPress={onAgain} color={passed ? '#fff' : p.main} shade={passed ? p.soft : p.deep} w={230 * s} h={88 * s}><Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: passed ? p.ink : '#fff' }}>{test ? 'Try again' : 'Play again'}</Text></Btn3D>
          <Btn3D onPress={onBack} color={passed ? p.main : '#fff'} shade={passed ? p.deep : p.soft} w={230 * s} h={88 * s}><Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: passed ? '#fff' : p.ink }}>{passed ? 'Next ›' : 'Map'}</Text></Btn3D>
        </View>
      </View>
      <Burst fire={passed ? fire : 0} />
    </View>
  );
}

/* ---------- a narrated, step-by-step mini lesson ---------- */
export function TeachCard({ it, onDone }: { it: Extract<Item, { k: 'teach' }>; onDone: () => void }) {
  const s = useScale();
  const { p } = useWorld();
  const [i, setI] = useState(0);
  const st = it.steps[i];
  useEffect(() => { const t = setTimeout(() => say(st.text), 350); return () => clearTimeout(t); }, [i, it]);
  const last = i >= it.steps.length - 1;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginLeft: 150 * s }}>
      <View style={{ width: 860 * s, backgroundColor: '#fffdf8', borderRadius: 40 * s, borderWidth: 6 * s, borderColor: '#fff', padding: 30 * s, alignItems: 'center', gap: 16 * s }}>
        <Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: p.deep }}>💡 {it.title}</Text>
        {st.visual && <VisualView v={st.visual} max={0.85} />}
        <Text style={{ fontFamily: F.read, fontSize: 30 * s, lineHeight: 44 * s, color: p.ink, textAlign: 'center' }}>{st.text}</Text>
        <View style={{ flexDirection: 'row', gap: 10 * s }}>{it.steps.map((_, k) => <View key={k} style={{ width: 14 * s, height: 14 * s, borderRadius: 7 * s, backgroundColor: k <= i ? p.main : '#e5dfee' }} />)}</View>
        <View style={{ flexDirection: 'row', gap: 20 * s }}>
          <Btn3D onPress={() => say(st.text)} color="#fff" shade={p.soft} w={210 * s} h={80 * s}><Text style={{ fontFamily: F.bubble, fontSize: 26 * s, color: p.ink }}>🔊 Again</Text></Btn3D>
          <Btn3D onPress={() => { stopVoice(); last ? onDone() : setI(i + 1); }} color={p.main} shade={p.deep} w={260 * s} h={80 * s}><Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: '#fff' }}>{last ? "I'm ready! ›" : 'Next ›'}</Text></Btn3D>
        </View>
      </View>
    </View>
  );
}
