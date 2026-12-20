// Children on this device, their settings, and their progress. Saved on the device only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import type { Grade, SubjectId } from './types';
import type { WorldId } from './worlds';

export type VoiceId = 'grace' | 'bella' | 'michael' | 'emma';

/** How a child's year is built. */
export type PathId = 'comprehensive' | 'companion' | 'homeschool' | 'adaptive' | 'supplemental';
/** School Companion pacing styles (built from research into how Christian schools pace each subject). */
export type PacingId = 'standard' | 'accelerated' | 'mastery' | 'spiral' | 'gentle';
export type SubjectPlan = {
  on: boolean;
  /** grade for this subject when it differs from the child's grade (homeschool, adaptive) */
  grade?: Grade;
  /** which pacing to follow (school companion) */
  pacing?: PacingId;
  /** the school's current week, so the app matches the class (school companion) */
  startWeek?: number;
  /** skills the parent skipped (homeschool) */
  skip?: string[];
  /** skills the parent moved, in their new order (homeschool) */
  order?: string[];
  /** where the placement check put the child: index into the subject's whole K-5 skill list (adaptive) */
  placedAt?: number;
};
export type Plan = { path: PathId; subjects: Partial<Record<SubjectId, SubjectPlan>>; daysPerWeek: 3 | 4 | 5; /** let the child open any station, not just the next one */ free?: boolean };

export type LevelResult = { stars: number; best: number; plays: number; last: string };
export type Child = {
  id: string;
  name: string;
  grade: Grade;
  world: WorldId;
  voice: VoiceId;
  /** how the name sounds, typed by a parent ("Lee-eye-lah"); empty uses the built-in list */
  sayAs?: string;
  /** stories and reading passages: auto = read aloud through 2nd grade, child reads from 3rd grade on */
  readAloud?: 'auto' | 'always' | 'never';
  created: string;
  plan: Plan;
  /** level id -> result */
  levels: Record<string, LevelResult>;
  treasure: number;
  /** items missed on earlier days, brought back for practice: course id -> list */
  review: Record<string, { key: string; day: string; item: any; skill?: string }[]>;
  /** skill id -> how many times the app has taught it another way, and the last way used */
  help?: Record<string, { tries: number; last: string; ways: string[] }>;
  /** day -> minutes played and levels finished */
  log: Record<string, { minutes: number; levels: number }>;
  /** journal writing, newest last: typed text and/or handwriting (compact path strings in a w x h box) */
  portfolio?: JournalEntry[];
};
export type JournalEntry = { id: string; day: string; prompt: string; subject: string; text?: string; ink?: string[]; w?: number; h?: number };

export type Settings = {
  /** subscription is active, or unlocked by an offer code (Apple tells us either way) */
  unlocked: boolean;
  /** a Lamplight family code redeemed on this iPad */
  code?: string;
  /** grown-up mode for the read-aloud check: grown-up taps right/wrong instead of the microphone */
  grownupCheck: boolean;
  dev: boolean;
  /** weekly parent report: who gets it and when */
  reports: { emails: string[]; phones: string[]; weekday: number; on: boolean; lastSent?: string };
  /** onboarding finished */
  setup: boolean;
  /** writing tool: auto turns pen mode on when a pencil is first used */
  tool?: 'auto' | 'finger' | 'pencil';
  /** a stylus has been used on this device */
  penSeen?: boolean;
  /** the school cursive the family uses; Abeka when not chosen */
  cursive?: 'abeka' | 'zaner' | 'dnealian';
};

type State = { children: Child[]; active: string | null; settings: Settings };

const KEY = 'lamplight.v1';
let state: State = { children: [], active: null, settings: { unlocked: false, grownupCheck: false, dev: false, reports: { emails: [], phones: [], weekday: 5, on: false }, setup: false } };
let subs: (() => void)[] = [];
const emit = () => subs.forEach(f => f());
let saveTimer: any = null;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 250); };

export async function loadProfiles() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); state = { ...state, ...s, settings: { ...state.settings, ...s.settings } }; }
  } catch {}
  state = { ...state, children: state.children.map(c => ({ ...c, plan: c.plan ?? { path: 'comprehensive', subjects: {}, daysPerWeek: 5 } })) };
  emit();
}

export const today = () => new Date().toISOString().slice(0, 10);
export const getState = () => state;
export const activeChild = (): Child | null => state.children.find(c => c.id === state.active) ?? null;

export function useProfiles() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set(n => n + 1); subs.push(f); return () => { subs = subs.filter(x => x !== f); }; }, []);
  return { ...state, child: activeChild() };
}

export function addChild(c: Omit<Child, 'id' | 'created' | 'levels' | 'treasure' | 'review' | 'log'>) {
  const child: Child = { ...c, id: Math.random().toString(36).slice(2, 10), created: today(), levels: {}, treasure: 0, review: {}, log: {} };
  state = { ...state, children: [...state.children, child], active: child.id };
  save(); emit();
  return child;
}
export function updateChild(id: string, patch: Partial<Child>) {
  state = { ...state, children: state.children.map(c => (c.id === id ? { ...c, ...patch } : c)) };
  save(); emit();
}
export function removeChild(id: string) {
  const children = state.children.filter(c => c.id !== id);
  state = { ...state, children, active: state.active === id ? children[0]?.id ?? null : state.active };
  save(); emit();
}
export function setActive(id: string) { state = { ...state, active: id }; save(); emit(); }
export function setSettings(p: Partial<Settings>) { state = { ...state, settings: { ...state.settings, ...p } }; save(); emit(); }

/* ---------- progress ---------- */

/** Stars from mistakes: 3 = clean or nearly, 2 = solid, 1 = finished but shaky. */
export function starsFor(mistakes: number, items: number) {
  const r = mistakes / Math.max(1, items);
  return r <= 0.1 ? 3 : r <= 0.3 ? 2 : 1;
}
/** A level counts as mastered (and opens the next one) at 2 stars or better. */
export const PASS = 2;

export function finishLevel(levelId: string, stars: number) {
  const c = activeChild(); if (!c) return { passed: false, first: false };
  const prev = c.levels[levelId];
  const best = Math.max(prev?.best ?? 0, stars);
  const first = (prev?.best ?? 0) < PASS && best >= PASS;
  const levels = { ...c.levels, [levelId]: { stars, best, plays: (prev?.plays ?? 0) + 1, last: today() } };
  const d = today(), log = { ...c.log, [d]: { minutes: c.log[d]?.minutes ?? 0, levels: (c.log[d]?.levels ?? 0) + 1 } };
  updateChild(c.id, { levels, log, treasure: c.treasure + stars });
  return { passed: stars >= PASS, first };
}
export const bestStars = (c: Child | null, levelId: string) => c?.levels[levelId]?.best ?? 0;

export function logMinute() {
  const c = activeChild(); if (!c) return;
  const d = today();
  updateChild(c.id, { log: { ...c.log, [d]: { minutes: (c.log[d]?.minutes ?? 0) + 1, levels: c.log[d]?.levels ?? 0 } } });
}

/* ---------- practice: things missed come back on a later day ---------- */
/** Saves a journal page to the active child's portfolio (the last 300 are kept). */
export function addJournal(e: Omit<JournalEntry, 'id' | 'day'>) {
  const c = activeChild(); if (!c) return;
  const entry: JournalEntry = { ...e, id: Math.random().toString(36).slice(2, 10), day: today() };
  updateChild(c.id, { portfolio: [...(c.portfolio ?? []), entry].slice(-300) });
}

export function recordMiss(course: string, key: string, item: any, skill?: string) {
  const c = activeChild(); if (!c) return;
  const list = (c.review[course] ?? []).filter(r => r.key !== key);
  updateChild(c.id, { review: { ...c.review, [course]: [...list, { key, day: today(), item, skill }].slice(-15) } });
}
export function clearReview(course: string, key: string) {
  const c = activeChild(); if (!c || !c.review[course]) return;
  updateChild(c.id, { review: { ...c.review, [course]: c.review[course].filter(r => r.key !== key) } });
}
export function reviewFor(course: string, n = 2) {
  const c = activeChild(); if (!c) return [];
  return (c.review[course] ?? []).filter(r => r.day < today()).slice(0, n);
}
