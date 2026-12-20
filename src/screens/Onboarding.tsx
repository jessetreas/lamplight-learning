// First-time setup (and "add a child" later): the child's name, grade, world and voice,
// then the learning path the parent wants, then the weekly parent report.
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GRADES, Grade, SUBJECTS, SubjectId, gradeName } from '../core/types';
import { WORLDS, WorldId, worldById } from '../core/worlds';
import { VOICES, say, setNameSound, setVoice } from '../core/voice';
import { VoiceStatus } from '../ui/VoiceStatus';
import { NameSound } from '../ui/NameSound';
import { PacingId, PathId, Plan, SubjectPlan, VoiceId, addChild, getState, setSettings } from '../core/profile';
import { PACING_OPTIONS } from '../paths/pacing';
import { SUBJECT_ORDER } from '../curriculum';
import { subjectHasGrade } from '../skills/library';
import { scheduleReportReminder } from '../core/report';
import { art } from '../ui/worldArt';
import { useScale } from '../ui/Kit';
import { F } from '../ui/theme';
import { Btn, Chip, Field, G, H, Option, P, Row, Sheet, Stepper, Toggle } from '../ui/Grown';
import Gate from './Gate';
import { CURSIVE_STYLES, CursiveStyle, setCursiveStyle } from '../draw/cursive';
import { CursiveSample } from '../ui/CursiveSample';

export const PATHS: { id: PathId; title: string; detail: string }[] = [
  { id: 'comprehensive', title: 'Comprehensive', detail: 'Our complete Christian curriculum in every subject, a full 36-week school year for their grade.' },
  { id: 'companion', title: 'School Companion', detail: "Follows your school's pacing and the week they're on, for practice that matches class." },
  { id: 'homeschool', title: 'Homeschool', detail: 'You choose the subjects, the grade for each, and how many days a week. Skip or rearrange lessons any time.' },
  { id: 'adaptive', title: 'Adaptive', detail: 'A short placement check in each subject finds exactly where to start, then skips what they already know.' },
  { id: 'supplemental', title: 'Supplemental', detail: 'Only the subjects you pick, with extra practice on the skills that are hard for them.' },
];
const SAMPLE = (name: string) => `Hi ${name || 'there'}! I'm so glad you're here. Let's learn something wonderful today.`;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Step = 'welcome' | 'gate' | 'name' | 'grade' | 'world' | 'voice' | 'path' | 'detail' | 'cursive' | 'reports';

export default function Onboarding({ onDone, addingChild }: { onDone: () => void; addingChild?: boolean }) {
  const s = useScale();
  const [step, setStep] = useState<Step>(addingChild ? 'name' : 'welcome');
  const [name, setName] = useState('');
  const [sayAs, setSayAs] = useState('');
  const [grade, setGrade] = useState<Grade>(0);
  const [world, setWorld] = useState<WorldId>('kingdom');
  const [voice, setV] = useState<VoiceId>('grace');
  const [path, setPath] = useState<PathId>('comprehensive');
  const [pacing, setPacing] = useState<PacingId>('standard');
  const [week, setWeek] = useState(1);
  const [days, setDays] = useState<3 | 4 | 5>(5);
  const [subjects, setSubjects] = useState<Partial<Record<SubjectId, boolean>>>({});
  const rep = getState().settings.reports;
  const [email, setEmail] = useState(rep.emails.join(', '));
  const [phone, setPhone] = useState(rep.phones.join(', '));
  const [weekday, setWeekday] = useState(rep.weekday);
  const [reportsOn, setReportsOn] = useState(true);
  const [cursive, setCursive] = useState<CursiveStyle>(getState().settings.cursive ?? 'abeka');

  const available = SUBJECT_ORDER.filter(x => subjectHasGrade(x, grade));
  const needsDetail = path === 'companion' || path === 'homeschool' || path === 'supplemental';
  const subjOn = (x: SubjectId) => subjects[x] ?? path !== 'supplemental';

  const finish = () => {
    const plans: Partial<Record<SubjectId, SubjectPlan>> = {};
    for (const x of available) plans[x] = { on: subjOn(x), pacing: path === 'companion' ? pacing : undefined, startWeek: path === 'companion' ? week : undefined };
    const plan: Plan = { path, subjects: plans, daysPerWeek: path === 'homeschool' ? days : 5 };
    addChild({ name: name.trim(), sayAs: sayAs.trim() || undefined, grade, world, voice, plan });
    if (!addingChild) {
      const reports = { ...rep, on: reportsOn && !!(email.trim() || phone.trim()), weekday,
        emails: email.split(',').map(e => e.trim()).filter(Boolean), phones: phone.split(',').map(p => p.trim()).filter(Boolean) };
      setSettings({ setup: true, reports, cursive });
      setCursiveStyle(cursive);
      scheduleReportReminder(reports, [name.trim()]).catch(() => {});
    }
    onDone();
  };
  const next: Record<Step, () => void> = {
    welcome: () => setStep('gate'), gate: () => setStep('name'), name: () => setStep('grade'), grade: () => setStep('world'),
    world: () => setStep('voice'), voice: () => setStep('path'), path: () => setStep(needsDetail ? 'detail' : 'cursive'),
    detail: () => (addingChild ? finish() : setStep('cursive')), cursive: () => setStep('reports'), reports: finish,
  };
  const go = () => { if (addingChild && (step === 'path' && !needsDetail)) return finish(); next[step](); };

  const bg = art(world).home;
  const nav = (ok = true, label = 'Next') => (
    <Row style={{ justifyContent: 'flex-end', marginTop: 6 * s }}>
      {step !== 'welcome' && step !== 'gate' && !(addingChild && step === 'name') && <Btn title="Back" kind="quiet" onPress={() => setStep(back(step, needsDetail))} />}
      {addingChild && step === 'name' && <Btn title="Cancel" kind="quiet" onPress={onDone} />}
      <Btn title={label} onPress={go} disabled={!ok} />
    </Row>
  );

  let body: React.ReactNode;
  if (step === 'gate') return <Wrap bg={bg}><Gate onPass={() => setStep('name')} why="Setting up Lamplight is for grown-ups." /></Wrap>;
  if (step === 'welcome') body = (
    <Sheet width={760} scroll={false}>
      <Text style={{ fontFamily: F.bubble, fontSize: 64 * s, color: G.brand, textAlign: 'center' }}>Lamplight</Text>
      <P center soft>Thy word is a lamp unto my feet, and a light unto my path. Psalm 119:105</P>
      <P center>A complete Christian school year from kindergarten to 5th grade: Bible, reading, phonics, spelling, language, math, handwriting, science and history, taught as games.</P>
      {nav(true, "Let's set up")}
    </Sheet>
  );
  else if (step === 'name') body = (
    <Sheet width={720} scroll={false}>
      <H>What's your child's first name?</H>
      <P soft>Their guide will cheer them on by name. Names stay on this device.</P>
      <Field value={name} onChange={setName} placeholder="First name" autoFocus onSubmit={() => name.trim() && go()} />
      <NameSound name={name} sayAs={sayAs} onChange={setSayAs} />
      {nav(!!name.trim())}
    </Sheet>
  );
  else if (step === 'grade') body = (
    <Sheet width={760} scroll={false}>
      <H>What grade is {name.trim()} in?</H>
      <P soft>You can change this any time, and set a different grade for any subject.</P>
      <Row wrap gap={14}>{GRADES.map(g => <Chip key={g} label={gradeName(g)} selected={grade === g} onPress={() => setGrade(g)} />)}</Row>
      {nav()}
    </Sheet>
  );
  else if (step === 'world') body = (
    <Sheet width={1040}>
      <H>Pick {name.trim()}'s world</H>
      <P soft>Every world has the same lessons. The world changes the pictures, the guide, and the treasure they collect.</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 * s, justifyContent: 'center' }}>
        {WORLDS.map(w => (
          <Pressable key={w.id} onPress={() => setWorld(w.id)} style={{ width: 228 * s, borderRadius: 22 * s, overflow: 'hidden', borderWidth: 5 * s, borderColor: world === w.id ? w.palette.main : 'transparent', backgroundColor: '#fff' }}>
            <View style={{ height: 128 * s, overflow: 'hidden' }}>
              <Image source={art(w.id).home} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <Image source={art(w.id).guide} style={{ position: 'absolute', bottom: 0, right: 6 * s, height: 118 * s, width: 90 * s }} resizeMode="contain" />
            </View>
            <View style={{ padding: 10 * s, backgroundColor: '#fff', height: 78 * s }}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.round, fontSize: 20 * s, color: G.ink }}>{w.emoji} {w.name}</Text>
              <Text style={{ fontSize: 15 * s, color: G.soft }}>Guide: {w.guide} · collects {w.treasure}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      {nav()}
    </Sheet>
  );
  else if (step === 'voice') body = (
    <Sheet width={760}>
      <H>Choose a voice</H>
      <P soft>Tap one to hear it. This voice reads every lesson.</P>
      <VoiceStatus />
      {VOICES.map(v => (
        <Option key={v.id} title={v.name} detail={v.about} selected={voice === v.id}
          onPress={async () => { setV(v.id); await setVoice(v.id); setNameSound(name.trim(), sayAs); say(SAMPLE(name.trim())); }} />
      ))}
      {nav()}
    </Sheet>
  );
  else if (step === 'path') body = (
    <Sheet width={860}>
      <H>How would you like {name.trim()} to learn?</H>
      {PATHS.map(p => <Option key={p.id} title={p.title} detail={p.detail} selected={path === p.id} onPress={() => setPath(p.id)} />)}
      {nav()}
    </Sheet>
  );
  else if (step === 'cursive') body = (
    <Sheet width={900}>
      <H>Which cursive does your school use?</H>
      <P soft>Lamplight teaches cursive from the middle of 2nd grade. Pick the style your family or school uses. You can change it later in the parent area.</P>
      {CURSIVE_STYLES.map(c => (
        <Option key={c.id} title={c.name + (c.id === 'abeka' ? '  (default)' : '')} detail={c.about.join(' ')} selected={cursive === c.id} onPress={() => setCursive(c.id)}
          left={<CursiveSample text="Jesus loves" use={c.id} width={280 * s} height={110 * s} />} />
      ))}
      {nav()}
    </Sheet>
  );
  else if (step === 'detail') body = (
    <Sheet width={860}>
      {path === 'companion' && <>
        <H>Match {name.trim()}'s school</H>
        <P soft>Which pacing is closest to their class? Pick the one that sounds most like their school.</P>
        {PACING_OPTIONS.map(p => <Option compact key={p.id} title={p.title} detail={p.detail} selected={pacing === p.id} onPress={() => setPacing(p.id)} />)}
        <H size={2}>Which week of the school year is it?</H>
        <P soft>Earlier weeks stay open for review. You can change this in the parent area.</P>
        <Stepper value={week} min={1} max={36} onChange={setWeek} label={`Week ${week}`} />
      </>}
      {(path === 'homeschool' || path === 'supplemental') && <>
        <H>{path === 'homeschool' ? 'Which subjects?' : 'Which subjects need extra help?'}</H>
        <P soft>{path === 'homeschool' ? 'Turn off any subject you teach another way.' : 'Pick at least one. Lamplight starts with the skills that are hardest for them.'}</P>
        {available.map(x => (
          <Option compact key={x} title={`${SUBJECTS[x].emoji}  ${SUBJECTS[x].name}`} selected={subjOn(x)} onPress={() => setSubjects(m => ({ ...m, [x]: !subjOn(x) }))} />
        ))}
        {path === 'homeschool' && <>
          <H size={2}>School days per week</H>
          <Row>{([3, 4, 5] as const).map(d => <Chip key={d} label={`${d} days`} selected={days === d} onPress={() => setDays(d)} />)}</Row>
        </>}
      </>}
      {nav(path !== 'supplemental' || available.some(subjOn), addingChild ? 'Finish' : 'Next')}
    </Sheet>
  );
  else body = (
    <Sheet width={820}>
      <H>Weekly progress report</H>
      <P soft>Every week Lamplight puts together a report: time spent, lessons finished, what was mastered, and what needs practice. On the day you pick, you'll get a reminder to send it with one tap.</P>
      <Row style={{ justifyContent: 'space-between' }}><P>Send a weekly report</P><Toggle on={reportsOn} onChange={setReportsOn} /></Row>
      {reportsOn && <>
        <P soft>Email to (separate with commas)</P>
        <Field value={email} onChange={setEmail} keyboard="email-address" placeholder="parent@example.com" />
        <P soft>Text to (optional)</P>
        <Field value={phone} onChange={setPhone} keyboard="phone-pad" placeholder="Phone number" />
        <P soft>Report day</P>
        <Row wrap gap={10}>{WEEKDAYS.map((d, i) => <Chip key={d} label={d.slice(0, 3)} selected={weekday === i} onPress={() => setWeekday(i)} />)}</Row>
      </>}
      {nav(true, 'Start learning')}
    </Sheet>
  );
  return <Wrap bg={bg}><View style={{ flex: 1, justifyContent: 'center' }}>{body}</View></Wrap>;
}

function back(step: Step, needsDetail: boolean): Step {
  const order: Step[] = ['welcome', 'gate', 'name', 'grade', 'world', 'voice', 'path', 'detail', 'cursive', 'reports'];
  let i = order.indexOf(step) - 1;
  if (order[i] === 'detail' && !needsDetail) i--;
  if (order[i] === 'gate') i--;
  return order[Math.max(0, i)];
}
function Wrap({ bg, children }: { bg: any; children: React.ReactNode }) {
  const s = useScale();
  return (
    <View style={{ flex: 1, backgroundColor: '#ece6ff' }}>
      <Image source={bg} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={6} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(40,24,80,0.18)' }]} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 30 * s }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>{children}</ScrollView>
    </View>
  );
}
