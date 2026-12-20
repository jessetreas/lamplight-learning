// Adaptive placement: a short check per subject that finds where a child should start.
// It searches the subject's whole K-5 skill list: 3 questions from a skill, 2 right moves up,
// fewer moves down. About 5 rounds (15 questions) places a child anywhere from K to 5th.
import { Grade, Item, SubjectId, shuffle } from '../core/types';
import { BY_SUBJECT, Skill } from '../skills/library';

export type Probe = { lo: number; hi: number; mid: number; round: number; passedMax: number };
const PER_ROUND = 3;
const usable = (it: Item) => it.k === 'choice' || it.k === 'number' || it.k === 'tiles' || it.k === 'write';

export function startPlacement(subject: SubjectId, grade: Grade): Probe {
  const all = BY_SUBJECT[subject] ?? [];
  const at = Math.max(0, all.findIndex(s => s.grade === grade));
  // start a little below the child's grade so the first questions feel winnable
  const mid = Math.max(0, at - 6);
  return { lo: 0, hi: all.length - 1, mid, round: 0, passedMax: -1 };
}
export function probeItems(subject: SubjectId, p: Probe): Item[] {
  const s: Skill | undefined = BY_SUBJECT[subject]?.[p.mid];
  if (!s) return [];
  return shuffle(s.week.make(2).filter(usable)).slice(0, PER_ROUND);
}
/** Record how many of the round's questions were right. Returns the next probe, or null when placed. */
export function nextProbe(subject: SubjectId, p: Probe, right: number): Probe | null {
  const pass = right >= 2;
  const lo = pass ? p.mid + 1 : p.lo, hi = pass ? p.hi : p.mid - 1;
  const passedMax = pass ? Math.max(p.passedMax, p.mid) : p.passedMax;
  if (lo > hi || p.round >= 6) return null;
  return { lo, hi, mid: Math.floor((lo + hi) / 2), round: p.round + 1, passedMax };
}
/** Where to start: the first skill after the highest one passed. */
export const placedAt = (p: Probe) => p.passedMax + 1;
export const placedGrade = (subject: SubjectId, at: number): Grade => (BY_SUBJECT[subject]?.[Math.min(at, (BY_SUBJECT[subject]?.length ?? 1) - 1)]?.grade ?? 0) as Grade;
