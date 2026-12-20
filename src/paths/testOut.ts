// Testing out: a short check on one week's lessons. Pass it (80% or better) and every lesson
// that week counts as done, so the next week opens. Writing, drawing and reading-aloud lessons
// can't be checked this way, so a week made only of those has no test.
import type { Item, Level, SubjectId } from '../core/types';
import { shuffle } from '../core/types';
import { activeChild, Child, PASS, updateChild } from '../core/profile';
import { stations } from './stations';

export const TEST_PASS = 0.8;
const checkable = (i: Item) => (i.k === 'choice' || i.k === 'number' || i.k === 'tiles' || i.k === 'hunt') && !(i as any).passage;
export const testId = (subject: SubjectId, week: number) => `test:${subject}:${week}`;

function weekLevels(child: Child, subject: SubjectId, week: number) {
  return stations(child, subject).list.filter(s => s.week === week && !s.paid).map(s => s.level);
}
/** Lessons in that week that a test can stand in for. */
function testable(levels: Level[]) {
  return levels.filter(l => { try { return l.make().some(checkable); } catch { return false; } });
}
export function canTestOut(child: Child, subject: SubjectId, week: number) {
  const ls = weekLevels(child, subject, week);
  return ls.some(l => (child.levels[l.id]?.best ?? 0) < PASS) && testable(ls).length > 0;
}
export function testLevel(child: Child, levelId: string): Level | undefined {
  const [, subject, w] = levelId.split(':'); const week = Number(w);
  const ls = testable(weekLevels(child, subject as SubjectId, week));
  if (!ls.length) return;
  return {
    id: levelId, title: `Test out of week ${week}`,
    make: () => {
      const per = Math.max(2, Math.ceil(12 / ls.length));
      return shuffle(ls.flatMap(l => shuffle(l.make().filter(checkable)).slice(0, per))).slice(0, 14);
    },
  };
}
/** Mark every lesson of that week done (only ever raises a score). */
export function passTestOut(levelId: string) {
  const c = activeChild(); if (!c) return;
  const [, subject, w] = levelId.split(':');
  const ids = weekLevels(c, subject as SubjectId, Number(w)).map(l => l.id);
  const levels = { ...c.levels };
  const d = new Date().toISOString().slice(0, 10);
  for (const id of ids) { const p = levels[id]; levels[id] = { stars: PASS, best: Math.max(p?.best ?? 0, PASS), plays: p?.plays ?? 0, last: p?.last ?? d }; }
  updateChild(c.id, { levels });
}
