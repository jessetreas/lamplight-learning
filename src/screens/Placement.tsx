// Adaptive placement check for one subject: rounds of 3 questions that move up or down the
// K-5 skill list until the child's starting point is found. No stars; every answer is fine.
import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { SUBJECTS, SubjectId, gradeName } from '../core/types';
import { updateChild, useProfiles } from '../core/profile';
import { nextProbe, placedGrade, probeItems, startPlacement, Probe } from '../paths/placement';
import Runner from '../play/Runner';
import { Frame } from '../ui/Frame';
import { Btn3D, useScale } from '../ui/Kit';
import { useWorld } from '../ui/worldArt';
import { F } from '../ui/theme';
import { say } from '../core/voice';

export default function Placement({ subject, onDone, onHome }: { subject: SubjectId; onDone: () => void; onHome: () => void }) {
  const s = useScale();
  const { child } = useProfiles();
  const { p } = useWorld();
  const [probe, setProbe] = useState<Probe>(() => startPlacement(subject, child!.grade));
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const right = useRef(0);
  const sub = SUBJECTS[subject];

  const endRound = () => {
    const r = right.current; right.current = 0;
    const n = nextProbe(subject, probe, r);
    if (n) return setProbe(n);
    const at = (r >= 2 ? Math.max(probe.passedMax, probe.mid) : probe.passedMax) + 1;
    const plan = child!.plan;
    updateChild(child!.id, { plan: { ...plan, subjects: { ...plan.subjects, [subject]: { ...(plan.subjects[subject] ?? { on: true }), placedAt: at } } } });
    setResult(at);
    say('All done! Thank you. Now you are ready to start.');
  };

  if (!started || result !== null) return (
    <Frame title={`${sub.name} check`} onHome={onHome}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22 * s, paddingLeft: 200 * s }}>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 32 * s, padding: 34 * s, maxWidth: 700 * s, gap: 10 * s }}>
          <Text style={{ fontFamily: F.bubble, fontSize: 36 * s, color: p.ink, textAlign: 'center' }}>{result === null ? `Let's see what you know in ${sub.name}!` : 'All set!'}</Text>
          <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: '#6b6282', textAlign: 'center' }}>
            {result === null ? 'Just do your best. Some questions might be easy and some might be tricky. That is okay!' : `${sub.name} starts at ${gradeName(placedGrade(subject, result))} level.`}
          </Text>
        </View>
        <Btn3D onPress={() => (result === null ? (setStarted(true), say("Here we go!")) : onDone())} color={p.main} shade={p.deep} w={300 * s} h={100 * s} round>
          <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: '#fff' }}>{result === null ? 'Start' : "Let's go!"}</Text>
        </Btn3D>
      </View>
    </Frame>
  );
  return (
    <Runner key={`${probe.round}-${probe.mid}`} courseId={`place-${subject}`} title={`${sub.name} check`} onHome={onHome} onBack={onHome}
      level={{ id: `place-${subject}`, title: 'Check', make: () => probeItems(subject, probe) }}
      check={{ onAnswer: ok => { if (ok) right.current++; }, onEnd: endRound }} />
  );
}
