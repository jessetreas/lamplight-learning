// Progress lives on the iPad only. No login, no server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type Section = 'read' | 'phonics' | 'math' | 'draw' | 'write' | 'spell' | 'puzzle' | 'hunt' | 'bible';
export const SECTIONS: Section[] = ['read', 'phonics', 'spell', 'hunt', 'bible', 'math', 'puzzle', 'write', 'draw'];
/** Word Families and Math have 20 levels (the whole year); the rest have 10. */
export const LEVELS: Record<Section, number> = { read: 20, phonics: 20, spell: 20, hunt: 20, bible: 25, math: 20, puzzle: 20, write: 20, draw: 20 };
export type Progress = {
  stars: Record<Section, number[]>; // best stars (0-3) per level
  jewels: number;
  totalStars: number;
  mastered: Record<string, number>; // heart word -> first-try reads
  grownupCheck: boolean; // tap buttons instead of the microphone
  unlockAll: boolean;
  dev: boolean;
  log: Record<string, DayLog>;                       // play log by day (YYYY-MM-DD)
  review: Partial<Record<Section, ReviewItem[]>>;    // things she missed, to practice on a later day
};
export type DayLog = { minutes: number; levels: number; opens: Partial<Record<Section, number>> };
export type ReviewItem = { key: string; day: string; item: any };
const KEY = 'whitlee.progress.v1';
const empty = (): Progress => ({
  stars: Object.fromEntries(SECTIONS.map(k => [k, Array(LEVELS[k]).fill(0)])) as Record<Section, number[]>,
  jewels: 0, totalStars: 0, mastered: {}, grownupCheck: false, unlockAll: false, dev: false, log: {}, review: {},
});

let state: Progress = empty();
let subs: ((p: Progress) => void)[] = [];
let loaded = false;

export async function loadProgress() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw), e = empty();
      // older saves had 10 levels everywhere: pad to the current number of levels
      const stars = Object.fromEntries(SECTIONS.map(k => [k, [...(p.stars?.[k] ?? []), ...e.stars[k]].slice(0, LEVELS[k])])) as Record<Section, number[]>;
      state = { ...e, ...p, stars };
    }
  } catch {}
  loaded = true;
  subs.forEach(s => s(state));
}
function save() { AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}); subs.forEach(s => s(state)); }
export function update(fn: (p: Progress) => Progress) { state = fn(state); save(); }
export function getProgress() { return state; }
export function resetProgress() { const keep = { grownupCheck: state.grownupCheck, dev: state.dev, log: state.log }; state = { ...empty(), ...keep }; save(); }

export function useProgress(): Progress {
  const [p, setP] = useState(state);
  useEffect(() => { subs.push(setP); if (loaded) setP(state); return () => { subs = subs.filter(s => s !== setP); }; }, []);
  return p;
}

export const isUnlocked = (p: Progress, s: Section, level: number) => p.unlockAll || p.dev || level === 0 || p.stars[s][level - 1] > 0;

/** Record a finished level. Returns true when it opened the next level for the first time. */
export function finishLevel(s: Section, level: number, stars: number): boolean {
  const before = state.stars[s][level];
  const opened = before === 0 && level < LEVELS[s] - 1;
  update(p => {
    const arr = [...p.stars[s]]; arr[level] = Math.max(arr[level], stars);
    const d = today(), day = p.log[d] ?? newDay();
    return { ...p, stars: { ...p.stars, [s]: arr }, jewels: p.jewels + 1, totalStars: p.totalStars + stars, log: { ...p.log, [d]: { ...day, levels: day.levels + 1 } } };
  });
  return opened;
}
export const starsFor = (mistakes: number, items: number) => (mistakes <= Math.max(1, Math.floor(items * 0.1)) ? 3 : mistakes <= Math.ceil(items * 0.35) ? 2 : 1);

/* ---------- play log ---------- */
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const newDay = (): DayLog => ({ minutes: 0, levels: 0, opens: {} });
function trimLog(log: Record<string, DayLog>) {
  const keys = Object.keys(log).sort();
  return keys.length > 120 ? Object.fromEntries(keys.slice(-120).map(k => [k, log[k]])) : log;
}
/** One more minute of play today (called once a minute while the app is open). */
export function logMinute() {
  update(p => { const d = today(), day = p.log[d] ?? newDay(); return { ...p, log: trimLog({ ...p.log, [d]: { ...day, minutes: day.minutes + 1 } }) }; });
}
/** She picked a section from the home screen. */
export function logOpen(s: Section) {
  update(p => { const d = today(), day = p.log[d] ?? newDay(); return { ...p, log: trimLog({ ...p.log, [d]: { ...day, opens: { ...day.opens, [s]: (day.opens[s] ?? 0) + 1 } } }) }; });
}

/* ---------- practice: missed things come back on a later day ---------- */
/** Remember something she missed. Missing it again pushes it to tomorrow. */
export function recordMiss(s: Section, key: string, item: any) {
  update(p => {
    const list = (p.review[s] ?? []).filter(r => r.key !== key);
    return { ...p, review: { ...p.review, [s]: [...list, { key, day: today(), item }].slice(-12) } };
  });
}
/** Up to n things missed on an earlier day, to start a level with. */
export function reviewFor(s: Section, n = 2): ReviewItem[] {
  const d = today();
  return (state.review[s] ?? []).filter(r => r.day < d).slice(0, n);
}
/** She got it right the first time: it is learned, stop practicing it. */
export function clearReview(s: Section, key: string) {
  if (!(state.review[s] ?? []).some(r => r.key === key)) return;
  update(p => ({ ...p, review: { ...p.review, [s]: (p.review[s] ?? []).filter(r => r.key !== key) } }));
}
