// The child's stations in a course, which ones are open, and what's next.
import { Course, Level, SubjectId } from '../core/types';
import { Child, PASS, getState } from '../core/profile';
import { courseForChild, firstOpenWeek } from './plan';
import { FREE_WEEKS } from '../core/store';

const DAYS: Record<3 | 4 | 5, number[]> = { 3: [1, 3, 5], 4: [1, 2, 3, 5], 5: [1, 2, 3, 4, 5] };
export type Station = { level: Level; week: number; day: number; open: boolean; best: number; quarter: number; /** needs the subscription */ paid: boolean };

export function stations(child: Child, subject: SubjectId): { course: Course; list: Station[] } {
  const course = courseForChild(child, subject);
  const keep = DAYS[child.plan.daysPerWeek ?? 5];
  const start = firstOpenWeek(child, subject);
  const free = child.plan.free || getState().settings.dev;
  const unlocked = getState().settings.unlocked;
  const list: Station[] = [];
  course.units.forEach((u, qi) => u.levels.forEach(l => {
    if (!keep.includes(l.day ?? 1)) return;
    const best = child.levels[l.id]?.best ?? 0;
    const prev = list[list.length - 1];
    const open = free || !prev || (l.week ?? 1) <= start && (prev.week < start || prev.best >= PASS) || prev.best >= PASS;
    const week = l.week ?? 1;
    // the free weeks are counted from where the child starts, so a placed child gets two full weeks too
    list.push({ level: l, week, day: l.day ?? 1, open, best, quarter: qi, paid: !unlocked && week > Math.max(start, 1) + FREE_WEEKS - 1 });
  }));
  return { course, list };
}
export const nextStation = (list: Station[]) => list.find(s => s.open && s.best < PASS) ?? list.filter(s => s.open).pop();
export const yearProgress = (list: Station[]) => list.filter(s => s.best >= PASS).length / Math.max(1, list.length);
