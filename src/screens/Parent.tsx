import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { C, F } from '../ui/theme';
import { BG, Card, Screen, useScale } from '../ui/Kit';
import { SECTIONS, resetProgress, update, useProgress } from '../store';
import { NAMES } from './names';
import { onVoiceProgress, voiceProgress, initVoice } from '../voice';
import { HEART_WORDS } from '../data/levels';

// Grown-up settings. Opened by holding the "Whitlee's Game" title for a few seconds.
export default function Parent({ onHome }: { onHome: () => void }) {
  const s = useScale();
  const p = useProgress();
  const [vp, setVp] = useState(voiceProgress);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => onVoiceProgress(setVp), []);
  const row = (label: string, value: string, onPress?: () => void, danger?: boolean) => (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 * s, borderBottomWidth: 1, borderColor: '#eadcf0' }}>
      <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: C.ink }}>{label}</Text>
      <Text style={{ fontFamily: F.bubble, fontSize: 24 * s, color: danger ? C.pinkDeep : C.lavenderDeep }}>{value}</Text>
    </Pressable>
  );
  // play log for the last 7 days
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  const week = days.map(d => p.log[d]).filter(Boolean);
  const played = week.filter(d => d.minutes > 0 || d.levels > 0).length;
  const mins = week.reduce((t, d) => t + d.minutes, 0);
  const opens: Record<string, number> = {};
  week.forEach(d => Object.entries(d.opens).forEach(([k, n]) => { opens[k] = (opens[k] ?? 0) + (n ?? 0); }));
  const fav = Object.entries(opens).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${NAMES[k as keyof typeof NAMES]} (${n})`);
  const todayLog = p.log[days[0]];
  const practice = SECTIONS.map(k => [k, (p.review[k] ?? []).length] as const).filter(([, n]) => n > 0).map(([k, n]) => `${NAMES[k]} ${n}`);
  const deckMastered = HEART_WORDS.filter(h => (p.mastered[h.word] ?? 0) >= 2).map(h => h.word);
  return (
    <Screen bg={BG.treasure} title="Grown-ups" onHome={onHome} titleSize={46}>
      <Card style={{ alignSelf: 'center', width: 860 * s, padding: 24 * s, marginTop: 10 * s }}>
        <Text style={{ fontFamily: F.round, fontSize: 20 * s, color: C.ink, lineHeight: 32 * s, paddingBottom: 8 * s, borderBottomWidth: 1, borderColor: '#eadcf0' }}>
          {SECTIONS.map(k => `${NAMES[k]}: ${p.stars[k].filter(x => x > 0).length}/${p.stars[k].length}`).join('    ')}
        </Text>
        <Text style={{ fontFamily: F.round, fontSize: 20 * s, color: C.ink, lineHeight: 30 * s, paddingVertical: 8 * s, borderBottomWidth: 1, borderColor: '#eadcf0' }}>
          {`Played ${played} of the last 7 days · ${mins} min this week · ${todayLog?.minutes ?? 0} min and ${todayLog?.levels ?? 0} levels today\n`}
          {`She picked most: ${fav.length ? fav.join(', ') : 'nothing yet'}\n`}
          {`Practice waiting: ${practice.length ? practice.join(', ') : 'none'}`}
        </Text>
        {row('Microphone', p.grownupCheck ? 'Off (grown-up taps)' : 'On', () => update(x => ({ ...x, grownupCheck: !x.grownupCheck })))}
        {row('Open every level', p.unlockAll ? 'Yes' : 'No', () => update(x => ({ ...x, unlockAll: !x.unlockAll })))}
        {row("Jessica's voice saved", Math.round(vp * 100) + '%', () => initVoice())}
        {row(confirm ? 'Tap again to erase all progress' : 'Start over', confirm ? 'Erase' : 'Reset', () => { if (confirm) { resetProgress(); setConfirm(false); } else setConfirm(true); }, true)}
        <Text style={{ fontFamily: F.body, fontSize: 18 * s, color: C.ink, marginTop: 12 * s }}>
          Heart words read right twice: {deckMastered.length ? deckMastered.join(', ') : 'none yet'}
        </Text>
      </Card>
    </Screen>
  );
}
