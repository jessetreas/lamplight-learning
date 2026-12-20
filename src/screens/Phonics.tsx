import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Btn3D, Burst, Card, Pop, ProgressBar, Screen, useScale, useShake, styles } from '../ui/Kit';
import Princess, { PRINCESSES } from '../ui/Princess';
import { House } from '../ui/Icons';
import { Family, PHONICS_LEVELS, onsetOf, rimeKey, wordKey } from '../data/phonics';
import { say, sayAll, stopVoice, registerText } from '../voice';
import { finishLevel, starsFor, clearReview, recordMiss, reviewFor } from '../store';
import { Hint, LevelDone, MicRow, praiseKey } from './common';
import { stopListening } from '../listen';

PHONICS_LEVELS.forEach(L => L.families.forEach(f => { registerText(rimeKey(f.rime), f.say); f.words.forEach(w => registerText(wordKey(w), w)); }));

type Item = { type: 'build' | 'read' | 'sort'; word: string; fam: Family; other?: Family; tiles?: string[] };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function makeItems(level: number): Item[] {
  const fams = PHONICS_LEVELS[level].families;
  const all = fams.flatMap(f => f.words.map(w => ({ w, f })));
  const withOnset = all.filter(x => onsetOf(x.w, x.f.rime).length > 0);
  const onsets = [...new Set(withOnset.map(x => onsetOf(x.w, x.f.rime)))];
  const extra = ['b', 'd', 'h', 'l', 'm', 'p', 's', 't', 'r', 'n'];
  const items: Item[] = [];
  const used = new Set<string>();
  const take = (pool: { w: string; f: Family }[]) => { const left = pool.filter(x => !used.has(x.w)); const x = pick(left.length ? left : pool); used.add(x.w); return x; };
  for (let i = 0; i < 3; i++) {
    const b = take(withOnset);
    const on = onsetOf(b.w, b.f.rime);
    const wrong = [...new Set(shuffle([...onsets, ...extra]))].filter(o => o !== on).slice(0, 2);
    items.push({ type: 'build', word: b.w, fam: b.f, tiles: shuffle([on, ...wrong]) });
    const r = take(all);
    items.push({ type: 'read', word: r.w, fam: r.f });
    const so = take(all);
    const other = pick(fams.filter(f => f !== so.f));
    items.push({ type: 'sort', word: so.w, fam: so.f, other });
  }
  return items;
}

function WordView({ word, rime, size, showOnset = true, glow }: { word: string; rime: string; size: number; showOnset?: boolean; glow?: boolean }) {
  const s = useScale();
  const on = word.slice(0, word.length - rime.length), end = word.slice(word.length - rime.length);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
      {showOnset && on.length > 0 && <Text style={{ fontFamily: F.read, fontSize: size, lineHeight: size * 1.2, color: C.ink }}>{on}</Text>}
      <View style={{ backgroundColor: glow ? '#ffd84d' : '#ffe98f', borderRadius: 22 * s, paddingHorizontal: 10 * s, borderBottomWidth: 8 * s, borderBottomColor: C.pink }}>
        <Text style={{ fontFamily: F.read, fontSize: size, lineHeight: size * 1.2, color: C.pinkDeep }}>{end}</Text>
      </View>
    </View>
  );
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function Phonics({ level, onMap, onHome }: { level: number; onMap: () => void; onHome: () => void }) {
  const s = useScale();
  const [round, setRound] = useState(0);
  const items = useMemo(() => [...reviewFor('phonics').map(r => r.item as Item), ...makeItems(level)], [level, round]);
  const [pos, setPos] = useState(0);
  const [busy, setBusy] = useState(false);
  const [got, setGot] = useState(false);
  const [miss, setMiss] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const [fire, setFire] = useState(0);
  const [done, setDone] = useState<null | { stars: number; opened: boolean }>(null);
  const { shake, style: shakeStyle } = useShake();
  const it = items[pos];
  const posRef = useRef(0); posRef.current = pos;

  const prompt = (i: Item) => {
    if (i.type === 'build') return sayAll(['x_make', wordKey(i.word)]);
    if (i.type === 'read') return say('x_read');
    return sayAll(['x_sort', wordKey(i.word)]);
  };
  useEffect(() => { setPos(0); setMistakes(0); setDone(null); (async () => { if (round === 0) await say('x_phonics'); })(); return () => { stopVoice(); stopListening(); }; }, [round]);
  useEffect(() => {
    setGot(false); setMiss(0); setChosen(null); setHint(''); setBusy(false);
    if (!(pos === 0 && round === 0)) { prompt(it); return; }
    const t = setTimeout(() => prompt(it), 3200);
    return () => clearTimeout(t);
  }, [pos, round]);

  const right = async () => {
    setGot(true); setFire(f => f + 1); setHint('');
    if (miss === 0) clearReview('phonics', it.type + it.word);
    const here = pos;
    await sayAll([praiseKey(pos), rimeKey(it.fam.rime), wordKey(it.word)]);
    if (posRef.current === here) { await wait(400); if (posRef.current === here) next(); }
  };
  const wrong = async () => {
    shake(); setMiss(m => m + 1); setMistakes(m => m + 1); recordMiss('phonics', it.type + it.word, it);
    setHint('Look at the end of the word!');
    await sayAll(['x_lookend', rimeKey(it.fam.rime), wordKey(it.word)]);
  };
  const act = async (fn: () => Promise<void>) => { if (busy || got) return; setBusy(true); try { await fn(); } catch {} finally { setBusy(false); } };
  const skip = () => { stopVoice(); stopListening(); setBusy(false); next(); };
  const next = () => {
    if (pos + 1 >= items.length) { const stars = starsFor(mistakes, items.length); setDone({ stars, opened: finishLevel('phonics', level, stars) }); return; }
    setPos(pos + 1);
  };

  if (done) return <Screen bg={BG.phonics} title="Word Families" onHome={onHome}><LevelDone section="phonics" stars={done.stars} opened={done.opened} onAgain={() => setRound(r => r + 1)} onMap={onMap} /></Screen>;

  const L = PHONICS_LEVELS[level];
  return (
    <Screen bg={BG.phonics} title="Word Families" onHome={onHome} onSkip={skip}>
      <ProgressBar value={pos / items.length} />
      <View style={{ flex: 1, paddingLeft: 200 * s, alignItems: 'center' }}>
        <Animated.View style={shakeStyle}>
          <Pop k={pos + '-' + round}>
            <Card style={{ width: 820 * s, minHeight: 340 * s, marginTop: 22 * s, alignItems: 'center', justifyContent: 'center', paddingVertical: 18 * s }}>
              {it.type === 'build' && (
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 * s }}>
                  <View style={{ minWidth: 150 * s, height: 170 * s, borderRadius: 24 * s, borderWidth: 5 * s, borderStyle: chosen ? 'solid' : 'dashed', borderColor: got ? C.mint : C.lavender, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 * s, backgroundColor: chosen ? '#fff' : 'rgba(166,124,240,0.08)' }}>
                    <Text style={{ fontFamily: F.read, fontSize: 130 * s, lineHeight: 160 * s, color: C.ink }}>{chosen ?? ''}</Text>
                  </View>
                  <WordView word={it.fam.rime} rime={it.fam.rime} size={150 * s} />
                </View>
              )}
              {it.type === 'read' && <WordView word={it.word} rime={it.fam.rime} size={170 * s} glow={got} />}
              {it.type === 'sort' && <Text style={{ fontFamily: F.read, fontSize: 170 * s, lineHeight: 205 * s, color: got ? C.pinkDeep : C.ink }}>{it.word}</Text>}
            </Card>
          </Pop>
        </Animated.View>
        <Hint text={hint} />
        <View style={{ position: 'absolute', bottom: 14 * s, left: 200 * s, right: 0, alignItems: 'center' }}>
          {it.type === 'build' && (
            <View style={{ flexDirection: 'row', gap: 30 * s, alignItems: 'center' }}>
              {it.tiles!.map(t => (
                <Btn3D key={t} onPress={() => act(async () => {
                  setChosen(t);
                  if (t === onsetOf(it.word, it.fam.rime)) await right(); else { await wrong(); setChosen(null); }
                })} color={C.cream} shade="#e3b8d4" w={150 * s} h={140 * s} radius={30 * s}>
                  <Text style={{ fontFamily: F.read, fontSize: 92 * s, lineHeight: 112 * s, color: C.ink }}>{t}</Text>
                </Btn3D>
              ))}
              <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={110 * s} h={110 * s} round disabled={!(got || miss >= 2) || busy}><Text style={[styles.label, { color: C.lavender, fontSize: 52 * s }]}>{'>'}</Text></Btn3D>
            </View>
          )}
          {it.type === 'read' && (
            <MicRow word={it.word} soundsLike={[]} busy={busy} setHint={setHint} canNext={got || miss >= 2} onNext={next}
              onReplay={() => sayAll([rimeKey(it.fam.rime), wordKey(it.word)])}
              onHear={ok => act(ok ? right : wrong)} />
          )}
          {it.type === 'sort' && (
            <View style={{ flexDirection: 'row', gap: 60 * s, alignItems: 'flex-end' }}>
              {[it.fam, it.other!].sort((a, b) => a.rime.localeCompare(b.rime)).map((f, i) => (
                <Btn3D key={f.rime} onPress={() => act(f === it.fam ? right : wrong)} color={i ? '#ffd2b8' : '#ffc6e1'} shade={i ? C.coralDeep : C.pinkDeep} w={250 * s} h={200 * s} radius={36 * s}>
                  <House size={90 * s} color={i ? C.coral : C.pink} />
                  <Text style={{ fontFamily: F.read, fontSize: 56 * s, lineHeight: 66 * s, color: C.ink }}>-{f.rime}</Text>
                </Btn3D>
              ))}
              <Btn3D onPress={next} color="#fff" shade="#d7b6e6" w={110 * s} h={110 * s} round disabled={!(got || miss >= 2) || busy}><Text style={[styles.label, { color: C.lavender, fontSize: 52 * s }]}>{'>'}</Text></Btn3D>
            </View>
          )}
        </View>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: -8 * s }}><Princess look={PRINCESSES.mira} pose={got ? 'cheer' : 'stand'} width={200 * s} /></View>
      <Burst fire={fire} />
    </Screen>
  );
}
