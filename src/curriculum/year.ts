// A school year is 36 weeks in 4 quarters. Every subject and grade fills all 36 weeks,
// five stations a week (one per school day): three learning days, a mixed review that pulls
// in earlier weeks, and a Friday week check. 180 stations per subject per grade.
import { Course, Grade, Item, Level, SubjectId, Unit, shuffle } from '../core/types';

export type Day = 1 | 2 | 3;
/** One week of a course. make(day) builds that day's items; day 1 is the gentlest. */
export type Week = { title: string; make: (day: Day) => Item[]; days?: [string, string, string]; id?: string; tags?: string[] };

export const WEEKS = 36;
export const QUARTER_NAMES = ['1st Quarter', '2nd Quarter', '3rd Quarter', '4th Quarter'];
export const DAY_NAMES = ['Learn', 'Practice', 'Go further', 'Review', 'Week check'];

const sample = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);
/** Items from earlier weeks, mostly the last few, for spaced review. */
function earlier(weeks: Week[], i: number, n: number): Item[] {
  if (i === 0) return [];
  const recent = weeks.slice(Math.max(0, i - 3), i), older = weeks.slice(0, Math.max(0, i - 3));
  const out: Item[] = [];
  for (let k = 0; k < n; k++) {
    const src = older.length && k % 3 === 2 ? older : recent;
    const w = src[Math.floor(Math.random() * src.length)];
    const pool = w.make(2).filter(it => it.k !== 'passage' && it.k !== 'story' && it.k !== 'journal' && it.k !== 'teach' && !('passage' in it && (it as any).passage));
    if (pool.length) out.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
}

/** Builds a full-year course from 36 weeks. */
export function yearCourse(subject: SubjectId, grade: Grade, title: string, prefix: string, weeks: Week[]): Course {
  if (weeks.length !== WEEKS) console.warn(`${prefix}: ${weeks.length} weeks (needs ${WEEKS})`);
  const units: Unit[] = QUARTER_NAMES.map((q, qi) => ({
    id: `${prefix}-q${qi + 1}`,
    title: q,
    levels: weeks.slice(qi * 9, qi * 9 + 9).flatMap((w, wi) => {
      const i = qi * 9 + wi, n = i + 1;
      const names = w.days ?? [w.title, w.title, w.title];
      const lv = (d: number, t: string, make: () => Item[]): Level => ({ id: w.id ? `${w.id}:d${d}` : `${prefix}w${n}d${d}`, title: t, make, week: n, day: d } as Level);
      return [
        lv(1, names[0], () => w.make(1)),
        lv(2, names[1], () => w.make(2)),
        lv(3, names[2], () => w.make(3)),
        lv(4, `Review: ${w.title}`, () => {
          const own = w.make(2).filter(it => it.k !== 'passage' && it.k !== 'story' && it.k !== 'journal' && !(it as any).passage);
          const mine = sample(own.length ? own : w.make(2), 5);
          return shuffle([...mine, ...earlier(weeks, i, 4)]);
        }),
        lv(5, `Week ${n} check`, () => {
          const parts = [w.make(1), w.make(3)].flat().filter(it => it.k !== 'passage' && it.k !== 'story' && it.k !== 'journal' && it.k !== 'teach' && !(it as any).passage);
          const base = parts.length >= 6 ? sample(parts, 7) : w.make(3);
          return shuffle([...base, ...earlier(weeks, i, 3)]);
        }),
      ];
    }),
  }));
  return { id: `${subject}-${grade}`, subject, grade, title, units };
}

/** n items cycling through the generators, shuffled. Generators may use the day to scale difficulty. */
export const mix = (n: number, d: Day, ...gens: ((d: Day) => Item)[]): Item[] =>
  shuffle(Array.from({ length: n }, (_, i) => gens[i % gens.length](d)));
/** A typical generated week: 6 / 8 / 10 items on days 1 / 2 / 3. */
export const genWeek = (title: string, ...gens: ((d: Day) => Item)[]): Week =>
  ({ title, make: d => mix(4 + d * 2, d, ...gens) });
