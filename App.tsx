// Lamplight: routes between setup, the child's home, a subject's year, a lesson, the placement
// check and the parent area. Everything a child does is saved on the device.
import { testLevel } from './src/paths/testOut';
import React, { useEffect, useState } from 'react';
import { AppState, KeyboardAvoidingView, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import { useFonts, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Andika_700Bold } from '@expo-google-fonts/andika';
import * as Notifications from 'expo-notifications';
import { SubjectId } from './src/core/types';
import { addChild, getState, loadProfiles, logMinute, setSettings, useProfiles } from './src/core/profile';
import { WORLDS } from './src/core/worlds';
import { prepareVoices, registerText, setNameSound, setVoice, stopVoice } from './src/core/voice';
import { stopListening } from './src/listen';
import { LINES } from './src/data/more';
import { stations } from './src/paths/stations';
import { helpLevel } from './src/skills/help';
import { redeemCode, refreshAccess } from './src/core/store';
import Onboarding from './src/screens/Onboarding';
import Home from './src/screens/Home';
import CourseMap from './src/screens/CourseMap';
import Placement from './src/screens/Placement';
import Parent from './src/screens/Parent';
import Gate from './src/screens/Gate';
import Runner from './src/play/Runner';
import Draw from './src/screens/Draw';
import DrawMap, { activeLadder, drawOpen } from './src/screens/DrawMap';
import { drawLevel } from './src/draw/ladder';
import { setCursiveStyle } from './src/draw/cursive';
import { Frame } from './src/ui/Frame';
import Unlock from './src/screens/Unlock';
import { catchAll, loadProblem, saveProblem } from './src/core/oops';

let where = 'start';
catchAll(() => where);
/** If a screen breaks, save what happened and go home instead of closing the app. */
class Boundary extends React.Component<{ onReset: () => void; children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: any) { saveProblem(where, e); setTimeout(() => { this.setState({ bad: false }); this.props.onReset(); }, 50); }
  render() { return this.state.bad ? <View style={{ flex: 1, backgroundColor: '#ece6ff' }} /> : this.props.children; }
}

for (const [k, t] of Object.entries(LINES)) registerText(k, t);

type Route =
  | { name: 'home' } | { name: 'map'; subject: SubjectId } | { name: 'play'; subject: SubjectId; levelId: string; from: 'home' | 'map' }
  | { name: 'place'; subject: SubjectId } | { name: 'gate'; then?: 'settings' } | { name: 'parent'; tab?: 'settings' } | { name: 'addChild' } | { name: 'unlock'; subject: SubjectId }
  | { name: 'drawmap' } | { name: 'draw'; levelId: string };

/** Web preview for checking screens: ?preview&grade=2&subject=writing&i=5 opens that station directly. Never runs on a device. */
function devPreview(setRoute: (r: Route) => void) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const q = new URLSearchParams(window.location.search);
  if (!q.has('preview')) return;
  const grade = Number(q.get('grade') ?? 0) as any;
  if (!getState().children.length) addChild({ name: q.get('name') ?? 'Ava', grade, world: (q.get('world') ?? WORLDS[0].id) as any, voice: 'grace', plan: { path: 'comprehensive', subjects: {}, daysPerWeek: 5, free: true } });
  setSettings({ setup: true, unlocked: !q.has('locked'), ...(q.get('cursive') ? { cursive: q.get('cursive') as any } : {}), ...(q.get('tool') ? { tool: q.get('tool') as any } : {}) });
  const subject = q.get('subject') as SubjectId | null;
  const child = getState().children[0];
  if (subject) {
    const list = stations(child, subject).list;
    const lv = list[Number(q.get('i') ?? 0)]?.level;
    if (lv) setRoute({ name: 'play', subject, levelId: lv.id, from: 'home' });
  }
}

export default function App() {
  useKeepAwake();
  const [fonts] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold, Andika_700Bold });
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const { child, children, settings } = useProfiles();

  useEffect(() => { loadProblem(); loadProfiles().then(() => { devPreview(setRoute); setReady(true); refreshAccess().catch(() => {}); prepareVoices(); }); }, []);
  useEffect(() => { if (child) setVoice(child.voice).catch(() => {}); }, [child?.id, child?.voice]);
  useEffect(() => { setCursiveStyle(settings.cursive); }, [settings.cursive]);
  useEffect(() => { if (child) setNameSound(child.name, child.sayAs); }, [child?.id, child?.name, child?.sayAs]);
  useEffect(() => {
    const t = setInterval(() => { if (AppState.currentState === 'active') logMinute(); }, 60000);
    const sub = AppState.addEventListener('change', st => { if (st !== 'active') { stopVoice(); stopListening(); } else prepareVoices(); });
    // the weekly report reminder opens the reports, behind the grown-ups check
    const n = Notifications.addNotificationResponseReceivedListener(r => { if ((r.notification.request.content.data as any)?.type === 'report') setRoute({ name: 'gate' }); });
    return () => { clearInterval(t); sub.remove(); n.remove(); };
  }, []);

  if (!fonts || !ready) return <View style={{ flex: 1, backgroundColor: '#ece6ff' }} />;
  const go = (r: Route) => { stopVoice(); stopListening(); setRoute(r); };
  where = JSON.stringify(route) + (child ? ` grade ${child.grade}` : '');
  const home = () => go({ name: 'home' });

  let screen: React.ReactNode;
  if (!settings.setup || !children.length) screen = <Onboarding onDone={home} />;
  else if (route.name === 'addChild') screen = <Onboarding addingChild onDone={() => go({ name: 'parent' })} />;
  else if (route.name === 'gate') screen = <Frame guide={false}><Gate onPass={() => go({ name: 'parent', tab: route.then })} onCancel={home} /></Frame>;
  else if (route.name === 'parent') screen = <Parent key={route.tab ?? 'p'} start={route.tab} onClose={home} onAddChild={() => go({ name: 'addChild' })} onRedeem={() => redeemCode().catch(() => {})} />;
  else if (route.name === 'drawmap') screen = <DrawMap onHome={home} onPlay={id => go({ name: 'draw', levelId: id })} onLocked={() => go({ name: 'gate', then: 'settings' })} />;
  else if (route.name === 'draw') {
    const level = drawLevel(route.levelId); const i = activeLadder().findIndex(l => l.id === route.levelId);
    screen = level && (drawOpen(i).open && !drawOpen(i).paid || settings.dev)
      ? <Draw key={route.levelId} courseId="draw" level={level} title={`Listen & Draw: ${level.title}`} onBack={() => go({ name: 'drawmap' })} onHome={home} />
      : <DrawMap onHome={home} onPlay={id => go({ name: 'draw', levelId: id })} onLocked={() => go({ name: 'gate', then: 'settings' })} />;
  }
  else if (route.name === 'unlock') screen = <Unlock onGrownups={() => go({ name: 'gate', then: 'settings' })} onBack={() => go({ name: 'map', subject: route.subject })} />;
  else if (!child) screen = <Onboarding addingChild onDone={home} />;
  else if (route.name === 'map') screen = <CourseMap subject={route.subject} onHome={home} onPlay={levelId => go({ name: 'play', subject: route.subject, levelId, from: 'map' })} />;
  else if (route.name === 'place') screen = <Placement subject={route.subject} onHome={home} onDone={() => go({ name: 'map', subject: route.subject })} />;
  else if (route.name === 'play') {
    const back = () => (route.from === 'map' ? go({ name: 'map', subject: route.subject }) : home());
    const special = route.levelId.startsWith('help:') || route.levelId.startsWith('test:');
    const st = special ? null : stations(child, route.subject).list.find(x => x.level.id === route.levelId);
    const level = route.levelId.startsWith('help:') ? helpLevel(child, route.levelId) : route.levelId.startsWith('test:') ? testLevel(child, route.levelId) : st?.level;
    if (st?.paid) screen = <Unlock onGrownups={() => go({ name: 'gate', then: 'settings' })} onBack={back} />;
    else if (!level) screen = <Home onDraw={() => go({ name: 'drawmap' })} onSubject={x => go({ name: 'map', subject: x })} onPlay={(x, id) => go({ name: 'play', subject: x, levelId: id, from: 'home' })} onPlace={x => go({ name: 'place', subject: x })} onGrownups={() => go({ name: 'gate' })} />;
    else {
      const first = level.make()[0];
      const props = { key: route.levelId, courseId: route.subject, level, title: level.title, onBack: back, onHome: home };
      screen = first?.k === 'draw' ? <Draw {...props} /> : <Runner {...props} onNext={(id: string) => go({ name: 'play', subject: route.subject, levelId: id, from: route.from })} />;
    }
  } else screen = <Home onDraw={() => go({ name: 'drawmap' })} onSubject={x => go({ name: 'map', subject: x })} onPlay={(x, id) => go({ name: 'play', subject: x, levelId: id, from: 'home' })} onPlace={x => go({ name: 'place', subject: x })} onGrownups={() => go({ name: 'gate' })} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar hidden />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Boundary onReset={home}>{screen}</Boundary>
      </KeyboardAvoidingView>
    </GestureHandlerRootView>
  );
}
