// The parent area (behind the grown-ups check): children, each child's learning plan,
// weekly reports, and settings.
import { isCode, makeCode } from '../core/codes';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FREE_WEEKS, PLANS, Price, manageSubscription, prices, restore, subscribe } from '../core/store';
import Svg, { Polyline } from 'react-native-svg';
import { GRADES, Grade, SUBJECTS, SubjectId, gradeName, gradeShort } from '../core/types';
import { WORLDS } from '../core/worlds';
import { VOICES, say, setVoice } from '../core/voice';
import { VoiceStatus } from '../ui/VoiceStatus';
import { NameSound } from '../ui/NameSound';
import { Child, PathId, SubjectPlan, getState, removeChild, setActive, setSettings, updateChild, useProfiles } from '../core/profile';
import { buildReport, emailReport, reportText, scheduleReportReminder, shareReport, textReport } from '../core/report';
import { PACING_OPTIONS } from '../paths/pacing';
import { gradeFor } from '../paths/plan';
import { SUBJECT_ORDER } from '../curriculum';
import { skillsFor, subjectHasGrade } from '../skills/library';
import { art } from '../ui/worldArt';
import { useScale } from '../ui/Kit';
import { F } from '../ui/theme';
import { Btn, Chip, Field, G, H, Option, P, Row, Stepper, Toggle } from '../ui/Grown';
import { PATHS } from './Onboarding';
import { clearProblem, lastProblem } from '../core/oops';
import { CURSIVE_STYLES, setCursiveStyle } from '../draw/cursive';
import { CursiveSample } from '../ui/CursiveSample';

type Tab = 'children' | 'plan' | 'reports' | 'settings';
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Parent({ onClose, onAddChild, onRedeem, start = 'children' }: { onClose: () => void; onAddChild: () => void; onRedeem: () => void; start?: Tab }) {
  const s = useScale();
  const { child, children, settings } = useProfiles();
  const [tab, setTab] = useState<Tab>(start);
  const tabs: [Tab, string][] = [['children', 'Children'], ['plan', 'Learning plan'], ['reports', 'Reports'], ['settings', 'Settings']];
  return (
    <View style={{ flex: 1, backgroundColor: '#f4f1fb', flexDirection: 'row' }}>
      <View style={{ width: 280 * s, backgroundColor: '#fff', paddingTop: 34 * s, paddingHorizontal: 18 * s, gap: 8 * s, borderRightWidth: 2, borderRightColor: G.line }}>
        <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: G.brand, marginBottom: 14 * s, paddingHorizontal: 10 * s }}>Lamplight</Text>
        {tabs.map(([id, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} style={{ paddingVertical: 16 * s, paddingHorizontal: 18 * s, borderRadius: 16 * s, backgroundColor: tab === id ? G.pick : 'transparent' }}>
            <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: tab === id ? G.brand : G.ink }}>{label}</Text>
          </Pressable>
        ))}
        <View style={{ flex: 1 }} />
        <View style={{ paddingBottom: 30 * s }}><Btn title="Back to learning" onPress={onClose} /></View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 40 * s, gap: 22 * s, maxWidth: 900 * s }} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
        {tab === 'children' && <ChildrenTab onAddChild={onAddChild} />}
        {tab === 'plan' && child && <PlanTab child={child} />}
        {tab === 'reports' && <ReportsTab />}
        {tab === 'settings' && <SettingsTab onRedeem={onRedeem} />}
      </ScrollView>
    </View>
  );
}

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  const s = useScale();
  return (
    <View style={{ backgroundColor: '#fff', borderRadius: 26 * s, padding: 28 * s, gap: 14 * s }}>
      <H size={2}>{title}</H>
      {note && <P soft>{note}</P>}
      {children}
    </View>
  );
}

function ChildrenTab({ onAddChild }: { onAddChild: () => void }) {
  const s = useScale();
  const { children, active } = useProfiles();
  return (
    <>
      <H>Children</H>
      {children.map(c => {
        const w = WORLDS.find(x => x.id === c.world)!;
        return (
          <Pressable key={c.id} onPress={() => setActive(c.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 18 * s, backgroundColor: '#fff', borderRadius: 26 * s, padding: 18 * s, borderWidth: 4 * s, borderColor: active === c.id ? G.brand : 'transparent' }}>
            <View style={{ width: 110 * s, height: 80 * s, borderRadius: 16 * s, overflow: 'hidden' }}>
              <Image source={art(c.world).home} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <Image source={art(c.world).guide} style={{ position: 'absolute', right: 0, bottom: 0, width: 60 * s, height: 76 * s }} resizeMode="contain" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: G.ink }}>{c.name}</Text>
              <Text style={{ fontSize: 18 * s, color: G.soft }}>{gradeName(c.grade)} · {w.name} · {PATHS.find(p => p.id === c.plan.path)?.title}</Text>
            </View>
            {active === c.id ? <Text style={{ fontFamily: F.round, color: G.brand, fontSize: 18 * s }}>Learning now</Text> : <Text style={{ fontFamily: F.round, color: G.soft, fontSize: 18 * s }}>Tap to switch</Text>}
            <Btn small kind="danger" title="Remove" onPress={() => Alert.alert(`Remove ${c.name}?`, 'Their progress on this device will be deleted. This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removeChild(c.id) }])} />
          </Pressable>
        );
      })}
      <Row><Btn title="Add a child" onPress={onAddChild} /></Row>
    </>
  );
}

function PlanTab({ child }: { child: Child }) {
  const s = useScale();
  const plan = child.plan;
  const [open, setOpen] = useState<SubjectId | null>(null);
  const setPlan = (p: Partial<Child['plan']>) => updateChild(child.id, { plan: { ...plan, ...p } });
  const setSub = (id: SubjectId, p: Partial<SubjectPlan>) => setPlan({ subjects: { ...plan.subjects, [id]: { on: true, ...(plan.subjects[id] ?? {}), ...p } } });
  const subjects = SUBJECT_ORDER.filter(x => GRADES.some(g => subjectHasGrade(x, g)));
  return (
    <>
      <H>{child.name}'s learning plan</H>
      <Section title="Grade">
        <Row wrap gap={10}>{GRADES.map(g => <Chip key={g} label={gradeName(g)} selected={child.grade === g} onPress={() => updateChild(child.id, { grade: g })} />)}</Row>
      </Section>
      <Section title="Stories and reading passages">
        <Row wrap gap={10}>{([['auto', 'Read to me through 2nd grade'], ['always', 'Always read to me'], ['never', 'I read them myself']] as const).map(([v, l]) => <Chip key={v} label={l} selected={(child.readAloud ?? 'auto') === v} onPress={() => updateChild(child.id, { readAloud: v })} />)}</Row>
      </Section>
      <Section title="Cursive style" note="For the whole family. Cursive starts in the middle of 2nd grade.">
        {CURSIVE_STYLES.map(c => {
          const on = (getState().settings.cursive ?? 'abeka') === c.id;
          return <Option compact key={c.id} title={c.name} detail={c.about.join(' ')} selected={on} onPress={() => { setSettings({ cursive: c.id }); setCursiveStyle(c.id); }}
            left={<CursiveSample text="Jesus loves" use={c.id} width={250 * s} height={100 * s} />} />;
        })}
      </Section>
      <Section title="Learning path">
        {PATHS.map(p => <Option compact key={p.id} title={p.title} detail={p.detail} selected={plan.path === p.id} onPress={() => setPlan({ path: p.id as PathId })} />)}
      </Section>
      {plan.path === 'homeschool' && (
        <Section title="School days per week">
          <Row>{([3, 4, 5] as const).map(d => <Chip key={d} label={`${d} days`} selected={plan.daysPerWeek === d} onPress={() => setPlan({ daysPerWeek: d })} />)}</Row>
        </Section>
      )}
      <Section title="Subjects" note={plan.path === 'companion' ? "Set each subject's pacing and the week the class is on." : plan.path === 'adaptive' ? 'Each subject starts where the placement check put it. You can run a check again any time.' : undefined}>
        {subjects.map(id => {
          const sp = plan.subjects[id] ?? { on: true };
          const g = gradeFor(child, id);
          const on = sp.on !== false && (plan.path !== 'supplemental' || sp.on === true);
          return (
            <View key={id} style={{ borderTopWidth: 2, borderTopColor: G.line, paddingTop: 14 * s, gap: 12 * s }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Pressable onPress={() => setOpen(open === id ? null : id)} style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: G.ink }}>{SUBJECTS[id].emoji}  {SUBJECTS[id].name}  <Text style={{ color: G.soft, fontSize: 18 * s }}>{gradeName(g)}{plan.path === 'companion' ? ` · ${PACING_OPTIONS.find(x => x.id === (sp.pacing ?? 'standard'))?.title} · week ${sp.startWeek ?? 1}` : ''}  {open === id ? '▲' : '▼'}</Text></Text>
                </Pressable>
                <Toggle on={on} onChange={v => setSub(id, { on: v })} />
              </Row>
              {open === id && (
                <View style={{ gap: 12 * s, paddingLeft: 10 * s }}>
                  <P soft>Grade for {SUBJECTS[id].name.toLowerCase()}</P>
                  <Row wrap gap={8}>{GRADES.filter(x => subjectHasGrade(id, x)).map(x => <Chip key={x} label={gradeShort(x)} selected={g === x} onPress={() => setSub(id, { grade: x as Grade, placedAt: undefined })} />)}</Row>
                  {plan.path === 'companion' && <>
                    <P soft>Pacing</P>
                    <Row wrap gap={8}>{PACING_OPTIONS.map(x => <Chip key={x.id} label={x.title} selected={(sp.pacing ?? 'standard') === x.id} onPress={() => setSub(id, { pacing: x.id })} />)}</Row>
                    <P soft>The class is on</P>
                    <Stepper value={sp.startWeek ?? 1} min={1} max={36} onChange={v => setSub(id, { startWeek: v })} label={`Week ${sp.startWeek ?? 1}`} />
                  </>}
                  {plan.path === 'adaptive' && <Row><Btn small kind="quiet" title="Run the placement check again" onPress={() => setSub(id, { placedAt: undefined })} /></Row>}
                  {plan.path === 'homeschool' && <SkipList child={child} id={id} sp={sp} setSub={setSub} />}
                </View>
              )}
            </View>
          );
        })}
      </Section>
      <Section title="Lesson order">
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}><P>Let {child.name} open any lesson</P><P soft>Off: each lesson opens after the one before it earns 2 stars.</P></View>
          <Toggle on={!!plan.free} onChange={v => setPlan({ free: v })} />
        </Row>
      </Section>
    </>
  );
}

function SkipList({ child, id, sp, setSub }: { child: Child; id: SubjectId; sp: SubjectPlan; setSub: (id: SubjectId, p: Partial<SubjectPlan>) => void }) {
  const s = useScale();
  const list = skillsFor(id, gradeFor(child, id));
  const skip = new Set(sp.skip ?? []);
  const order = sp.order ?? [];
  const ordered = [...order.map(x => list.find(k => k.id === x)!).filter(Boolean), ...list.filter(k => !order.includes(k.id))];
  const move = (i: number, d: -1 | 1) => { const ids = ordered.map(k => k.id); const j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; setSub(id, { order: ids }); };
  return (
    <View style={{ gap: 6 * s }}>
      <P soft>Turn weeks off to skip them, or move them earlier or later.</P>
      {ordered.map((k, i) => (
        <Row key={k.id} style={{ justifyContent: 'space-between', paddingVertical: 4 * s }}>
          <Text style={{ flex: 1, fontSize: 19 * s, color: skip.has(k.id) ? '#aaa2bd' : G.ink }}>{i + 1}. {k.title}</Text>
          <Pressable onPress={() => move(i, -1)} hitSlop={8}><Text style={{ fontSize: 22 * s, color: G.brand, paddingHorizontal: 10 * s }}>↑</Text></Pressable>
          <Pressable onPress={() => move(i, 1)} hitSlop={8}><Text style={{ fontSize: 22 * s, color: G.brand, paddingHorizontal: 10 * s }}>↓</Text></Pressable>
          <Toggle on={!skip.has(k.id)} onChange={v => { const n = new Set(skip); v ? n.delete(k.id) : n.add(k.id); setSub(id, { skip: [...n] }); }} />
        </Row>
      ))}
    </View>
  );
}

function ReportsTab() {
  const s = useScale();
  const { children, settings } = useProfiles();
  const r = settings.reports;
  const [email, setEmail] = useState(r.emails.join(', '));
  const [phone, setPhone] = useState(r.phones.join(', '));
  const save = (p: Partial<typeof r>) => {
    const next = { ...r, ...p, emails: email.split(',').map(x => x.trim()).filter(Boolean), phones: phone.split(',').map(x => x.trim()).filter(Boolean), ...p };
    setSettings({ reports: next });
    scheduleReportReminder(next, children.map(c => c.name)).catch(() => {});
  };
  return (
    <>
      <H>Weekly reports</H>
      <Section title="Schedule" note="On the day you pick, at 6 pm, you'll get a reminder that the week's report is ready to send.">
        <Row style={{ justifyContent: 'space-between' }}><P>Weekly report reminder</P><Toggle on={r.on} onChange={on => save({ on })} /></Row>
        <P soft>Report day</P>
        <Row wrap gap={8}>{WEEKDAYS.map((d, i) => <Chip key={d} label={d.slice(0, 3)} selected={r.weekday === i} onPress={() => save({ weekday: i })} />)}</Row>
        <P soft>Email to (separate with commas)</P>
        <Field value={email} onChange={setEmail} keyboard="email-address" placeholder="parent@example.com" onSubmit={() => save({})} />
        <P soft>Text to</P>
        <Field value={phone} onChange={setPhone} keyboard="phone-pad" placeholder="Phone number" onSubmit={() => save({})} />
        <Row><Btn small title="Save" onPress={() => save({})} /></Row>
      </Section>
      {children.map(c => <ChildReport key={c.id} child={c} />)}
    </>
  );
}
function ChildReport({ child }: { child: Child }) {
  const s = useScale();
  const { settings } = useProfiles();
  const rep = useMemo(() => buildReport(child), [child]);
  const send = (f: () => Promise<void>) => f().then(() => setSettings({ reports: { ...getState().settings.reports, lastSent: new Date().toISOString().slice(0, 10) } })).catch(() => {});
  return (
    <Section title={`${child.name}'s week`}>
      <Row gap={14}>
        {[[rep.minutes, 'minutes'], [rep.days, 'days active'], [rep.stations, 'stations']].map(([n, l]) => (
          <View key={String(l)} style={{ flex: 1, backgroundColor: G.pick, borderRadius: 18 * s, padding: 16 * s }}>
            <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: G.brand }}>{n}</Text><Text style={{ fontSize: 17 * s, color: G.soft }}>{l}</Text>
          </View>
        ))}
      </Row>
      <P soft>{reportText(rep).split('\n').slice(2).join('\n') || 'No lessons yet this week.'}</P>
      <Row wrap gap={10}>
        <Btn small title="Email report" onPress={() => send(() => emailReport(rep, settings.reports.emails))} />
        <Btn small kind="quiet" title="Text report" onPress={() => send(() => textReport(rep, settings.reports.phones))} />
        <Btn small kind="quiet" title="Save or print PDF" onPress={() => send(() => shareReport(rep))} />
      </Row>
      <Journal child={child} />
    </Section>
  );
}
/** The newest journal pages, as the child wrote them. */
function Journal({ child }: { child: Child }) {
  const s = useScale();
  const [all, setAll] = useState(false);
  const pages = [...(child.portfolio ?? [])].reverse().slice(0, all ? 60 : 3);
  if (!pages.length) return <P soft>Journal pages {child.name} writes will appear here.</P>;
  return (
    <View style={{ gap: 12 * s }}>
      <Text style={{ fontFamily: F.bubble, fontSize: 22 * s, color: G.ink }}>Journal</Text>
      {pages.map(e => (
        <View key={e.id} style={{ borderWidth: 2, borderColor: G.line, borderRadius: 16 * s, padding: 14 * s, gap: 8 * s }}>
          <Text style={{ fontSize: 15 * s, color: G.soft }}>{e.day} · {e.prompt}</Text>
          {e.text ? <Text style={{ fontSize: 19 * s, color: G.ink, lineHeight: 28 * s }}>{e.text}</Text> : (
            <Svg width="100%" height={200 * s} viewBox={`0 0 ${e.w ?? 900} ${e.h ?? 500}`}>
              {(e.ink ?? []).map((d, i) => <Polyline key={i} points={d} fill="none" stroke="#5b3fa8" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />)}
            </Svg>
          )}
        </View>
      ))}
      {(child.portfolio?.length ?? 0) > 3 && <Btn small kind="quiet" title={all ? 'Show fewer' : `Show all ${child.portfolio!.length} pages`} onPress={() => setAll(a => !a)} />}
    </View>
  );
}

function Subscription({ onRedeem }: { onRedeem: () => void }) {
  const s = useScale();
  const { settings } = useProfiles();
  const [list, setList] = useState<Price[]>([]);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  React.useEffect(() => { prices().then(setList).catch(() => {}); }, []);
  const [code, setCode] = useState('');
  const useCode = () => {
    if (isCode(code)) { setSettings({ unlocked: true, code: code.trim().toUpperCase() }); setMsg('Code accepted. Lamplight is unlocked on this iPad.'); setCode(''); }
    else setMsg('That code did not work. Check the letters and try again.');
  };
  const run = async (key: string, f: () => Promise<unknown>, done = '') => {
    setBusy(key); setMsg('');
    try { await f(); if (done) setMsg(done); } catch (e) { setMsg((e as Error).message || 'Something went wrong. Please try again.'); }
    setBusy('');
  };
  return (
    <Section title="Subscription" note={settings.unlocked ? undefined : `The first ${FREE_WEEKS} weeks of every subject are free. A subscription opens the whole school year in every subject, for every child on this iPad.`}>
      {settings.unlocked ? (
        <>
          <P>Lamplight is unlocked. Thank you!</P>
          <Row wrap gap={10}><Btn small kind="quiet" title="Manage subscription" onPress={() => manageSubscription()} /></Row>
        </>
      ) : (
        <View style={{ gap: 12 * s }}>
          {PLANS.map(pl => {
            const pr = list.find(x => x.sku === pl.sku);
            return (
              <Option key={pl.sku} title={`${pl.label}${pr ? ' · ' + pr.price : ''}`} detail={pl.note || (pr ? pr.title : 'Price shown by the App Store')}
                selected={false} onPress={() => run(pl.sku, () => subscribe(pl.sku))} />
            );
          })}
          {busy && <P soft>Talking to the App Store...</P>}
        </View>
      )}
      <Row wrap gap={10}>
        <Btn small kind="quiet" title="App Store offer code" onPress={() => run('code', async () => { onRedeem(); })} />
        <Btn small kind="quiet" title="Restore purchases" onPress={() => run('restore', async () => { const ok = await restore(); if (!ok) throw new Error('No active subscription was found for this Apple ID.'); }, 'Your subscription is restored.')} />
      </Row>
      {!settings.unlocked && (
        <View style={{ gap: 8 * s }}>
          <P>Have a Lamplight code?</P>
          <Field value={code} onChange={setCode} placeholder="LAMP-XXXX-XXXX" onSubmit={useCode} />
          <Row><Btn small title="Use code" onPress={useCode} disabled={!code.trim()} /></Row>
        </View>
      )}
      {!!msg && <P soft>{msg}</P>}
      <P soft>Subscriptions renew automatically unless canceled at least 24 hours before the end of the period. Manage or cancel any time in Settings, then your Apple ID, then Subscriptions.</P>
      <Row wrap gap={14}>
        <Pressable onPress={() => Linking.openURL(TERMS_URL)}><Text style={{ color: G.brand, fontSize: 16 * s }}>Terms of Use</Text></Pressable>
        <Pressable onPress={() => Linking.openURL(PRIVACY_URL)}><Text style={{ color: G.brand, fontSize: 16 * s }}>Privacy Policy</Text></Pressable>
      </Row>
    </Section>
  );
}
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY_URL = 'https://jessetreas.github.io/lamplight-voices/privacy.html';

function SettingsTab({ onRedeem }: { onRedeem: () => void }) {
  const [codeName, setCodeName] = useState('');
  const [made, setMade] = useState('');
  const s = useScale();
  const { child, settings } = useProfiles();
  const [taps, setTaps] = useState(0);
  const [pin, setPin] = useState('');
  return (
    <>
      <H>Settings</H>
      {lastProblem() && (
        <Section title="Last problem" note="Something went wrong here. The app went back home instead of closing. A screenshot of this helps us fix it.">
          <Text selectable style={{ fontSize: 15 * s, color: G.soft }}>{lastProblem()!.when} · {lastProblem()!.where}{'\n'}{lastProblem()!.message}{'\n'}{lastProblem()!.stack}</Text>
          <Btn title="Clear" kind="quiet" onPress={() => { clearProblem(); setTaps(t => t); }} />
        </Section>
      )}
      {!settings.unlocked && <Subscription onRedeem={onRedeem} />}
      {child && (
        <Section title={`${child.name}'s world and voice`}>
          <Row wrap gap={10}>{WORLDS.map(w => <Chip key={w.id} label={`${w.emoji} ${w.name}`} selected={child.world === w.id} onPress={() => updateChild(child.id, { world: w.id })} />)}</Row>
          <NameSound name={child.name} sayAs={child.sayAs ?? ''} onChange={t => updateChild(child.id, { sayAs: t })} />
          {VOICES.map(v => <Option compact key={v.id} title={v.name} detail={v.about} selected={child.voice === v.id} onPress={async () => { updateChild(child.id, { voice: v.id }); await setVoice(v.id); say(`Hi ${child.name}! This is how I sound.`); }} />)}
        </Section>
      )}
      <Section title="Reading out loud">
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}><P>Grown-up listens instead of the microphone</P><P soft>When your child reads a word aloud, you tap right or try again.</P></View>
          <Toggle on={settings.grownupCheck} onChange={v => setSettings({ grownupCheck: v })} />
        </Row>
      </Section>
      <Section title="Writing tool">
        <P soft>With Apple Pencil, lines follow pressure like a real pencil, letters are sized like school paper for each grade, and a hand resting on the screen is ignored. Lamplight also gives gentle tips if your child presses too hard or grips the pencil in a fist.</P>
        <Row wrap gap={10}>
          {([['auto', 'Automatic'], ['pencil', 'Apple Pencil'], ['finger', 'Finger']] as const).map(([id, label]) => (
            <Chip key={id} label={label} selected={(settings.tool ?? 'auto') === id} onPress={() => setSettings({ tool: id })} />
          ))}
        </Row>
        <P soft>{(settings.tool ?? 'auto') === 'auto' ? (settings.penSeen ? 'A pencil has been used here, so pen mode is on.' : 'Pen mode turns on the first time a pencil touches the screen.') : ''}</P>
      </Section>
      {settings.unlocked && <Subscription onRedeem={onRedeem} />}
      <Pressable onPress={() => setTaps(t => t + 1)}><Text style={{ color: '#b3abc6', fontSize: 15 * s, textAlign: 'center' }}>Lamplight 1.0</Text></Pressable>
      {taps >= 7 && (
        <Section title="Developer">
          {settings.dev ? <>
            <Row><P>Developer mode is on.</P><Btn small kind="quiet" title="Turn off" onPress={() => setSettings({ dev: false })} /></Row>
            <P soft>Family codes: make one here, then type it on any other iPad under Settings, Subscription. Pick up to 4 letters for the code, or leave it blank for a random one.</P>
            <Field value={codeName} onChange={setCodeName} placeholder="Optional: 4 letters, like WHIT" />
            <Row><Btn small title="Make a code" onPress={() => setMade(makeCode(codeName))} /></Row>
            {!!made && <Text selectable style={{ fontFamily: F.bubble, fontSize: 34 * s, color: G.ink }}>{made}</Text>}
          </> : <>
            <Field value={pin} onChange={setPin} keyboard="number-pad" placeholder="PIN" onSubmit={() => pin === '1234' && setSettings({ dev: true })} />
            <Row><Btn small title="Unlock" onPress={() => pin === '1234' && setSettings({ dev: true })} /></Row>
          </>}
        </Section>
      )}
    </>
  );
}
