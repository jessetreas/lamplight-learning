import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import { useFonts, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Andika_700Bold } from '@expo-google-fonts/andika';
import { loadProgress, Section, logMinute, logOpen } from './src/store';
import { initVoice, stopVoice } from './src/voice';
import { stopListening } from './src/listen';
import { BG } from './src/ui/Kit';
import { MATH_LEVELS, READ_LEVELS } from './src/data/levels';
import { PHONICS_LEVELS } from './src/data/phonics';
import { WRITE_LEVELS, SPELL_LEVELS, PUZZLE_LEVELS, HUNT_LEVELS, DRAW_LEVELS2, LINES } from './src/data/more';
import { registerText } from './src/voice';
import Write from './src/screens/Write';
import Spell from './src/screens/Spell';
import Puzzle from './src/screens/Puzzle';
import Hunt from './src/screens/Hunt';
import Bible from './src/screens/Bible';
import { BIBLE_LEVELS } from './src/data/bible';
import { MATH2_LEVELS } from './src/data/math2';
for (const [k, t] of Object.entries(LINES)) registerText(k, t);
import Home from './src/screens/Home';
import LevelMap from './src/screens/LevelMap';
import HeartWords from './src/screens/HeartWords';
import Phonics from './src/screens/Phonics';
import MathGame from './src/screens/Math';
import Draw from './src/screens/Draw';
import Treasure from './src/screens/Treasure';
import Parent from './src/screens/Parent';

type Route = { name: 'home' } | { name: 'map'; section: Section } | { name: 'play'; section: Section; level: number } | { name: 'treasure' } | { name: 'parent' };

const MAPS: Record<Section, { title: string; bg: any; names: string[] }> = {
  read: { title: 'Heart Words', bg: BG.read, names: READ_LEVELS.map(l => l.name) },
  phonics: { title: 'Word Families', bg: BG.phonics, names: PHONICS_LEVELS.map(l => l.name) },
  math: { title: 'Math', bg: BG.math, names: [...MATH_LEVELS.map(l => l.name), ...MATH2_LEVELS.map(l => l.name)] },
  draw: { title: 'Listen & Draw', bg: BG.draw, names: DRAW_LEVELS2.map(l => l.name) },
  write: { title: 'Writing', bg: BG.write, names: WRITE_LEVELS.map(l => l.name) },
  spell: { title: 'Spelling', bg: BG.spell, names: SPELL_LEVELS.map(l => l.name) },
  puzzle: { title: 'Puzzles', bg: BG.puzzle, names: PUZZLE_LEVELS.map(l => l.name) },
  hunt: { title: 'Sound Hunt', bg: BG.hunt, names: HUNT_LEVELS.map(l => l.name) },
  bible: { title: 'Bible', bg: BG.bible, names: BIBLE_LEVELS.map(l => l.name) },
};

export default function App() {
  useKeepAwake();
  const [fonts] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold, Andika_700Bold });
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<Route>({ name: 'home' });
  useEffect(() => { loadProgress().then(() => setReady(true)); initVoice(); }, []);
  // play log: count each minute the game is open on screen
  useEffect(() => {
    const t = setInterval(() => { if (AppState.currentState === 'active') logMinute(); }, 60000);
    return () => clearInterval(t);
  }, []);
  const go = (r: Route) => { setRoute(r); setTimeout(() => { try { stopListening(); } catch {} try { stopVoice(); } catch {} }, 0); };
  const home = () => go({ name: 'home' });

  if (!fonts || !ready) return <View style={{ flex: 1, backgroundColor: '#ffd6e8' }} />;
  let screen: React.ReactNode;
  if (route.name === 'home') screen = <Home go={t => { if (t !== 'treasure') logOpen(t); go(t === 'treasure' ? { name: 'treasure' } : { name: 'map', section: t }); }} onParent={() => go({ name: 'parent' })} />;
  else if (route.name === 'map') screen = <LevelMap section={route.section} {...MAPS[route.section]} onHome={home} onPick={level => go({ name: 'play', section: route.section, level })} />;
  else if (route.name === 'play') {
    const back = () => go({ name: 'map', section: route.section });
    const props = { key: route.section + route.level, level: route.level, onMap: back, onHome: home };
    const S = { bible: Bible, read: HeartWords, phonics: Phonics, math: MathGame, draw: Draw, write: Write, spell: Spell, puzzle: Puzzle, hunt: Hunt }[route.section];
    screen = <S {...props} />;
  } else if (route.name === 'treasure') screen = <Treasure onHome={home} />;
  else screen = <Parent onHome={home} />;
  return (
    <View style={{ flex: 1 }}>
      <StatusBar hidden />
      {screen}
    </View>
  );
}
