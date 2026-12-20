// School Companion pacing styles. Each one is just an order of library skills; no content lives here.
// The styles come from how Christian schools and homeschool programs pace subjects:
//   standard     Lamplight's own order.
//   accelerated  a traditional, fast-moving school: next year's place value, regrouping,
//                multiplication, money and time arrive early.
//   mastery      one big topic per year, finished before moving on.
//   spiral       topics rotate week to week with constant review.
//   gentle       starts with a quarter of review from last year, then moves at a gentler pace.
import { Grade, SubjectId } from '../core/types';
import type { PacingId } from '../core/profile';
import { BY_SUBJECT, Skill, skillsFor } from '../skills/library';

export const PACING_OPTIONS: { id: PacingId; title: string; detail: string }[] = [
  { id: 'standard', title: 'Standard', detail: 'A typical Christian-school year, one grade at a time.' },
  { id: 'accelerated', title: 'Accelerated', detail: 'Fast-moving traditional schools. Big skills like regrouping, multiplication and cursive come early.' },
  { id: 'mastery', title: 'Mastery', detail: 'One big topic at a time, finished before moving on.' },
  { id: 'spiral', title: 'Spiral', detail: 'A little of everything each week, with steady review.' },
  { id: 'gentle', title: 'Gentle', detail: 'Starts with review and moves at a calmer pace.' },
];

const WEEKS = 36;
const fill = (picked: Skill[], subject: SubjectId, grade: Grade): Skill[] => {
  const seen = new Set<string>(); const out: Skill[] = [];
  for (const s of picked) if (!seen.has(s.id)) { seen.add(s.id); out.push(s); }
  for (const s of skillsFor(subject, grade)) { if (out.length >= WEEKS) break; if (!seen.has(s.id)) { seen.add(s.id); out.push(s); } }
  return out.slice(0, WEEKS);
};
const has = (s: Skill, ...tags: string[]) => tags.some(t => s.tags.includes(t));

/** Math topic per year for the mastery style. */
const MASTERY_FOCUS: Record<Grade, string[]> = {
  0: ['number-sense', 'patterns', 'geometry', 'calendar'],
  1: ['addition', 'subtraction', 'number-sense'],
  2: ['multi-digit', 'place-value', 'money', 'measurement'],
  3: ['multiplication'],
  4: ['division', 'multiplication'],
  5: ['fractions', 'decimals', 'percent'],
};

export function pacedYear(subject: SubjectId, grade: Grade, pacing: PacingId): Skill[] {
  const mine = skillsFor(subject, grade);
  const next = grade < 5 ? skillsFor(subject, (grade + 1) as Grade) : [];
  const prev = grade > 0 ? skillsFor(subject, (grade - 1) as Grade) : [];
  const all = BY_SUBJECT[subject] ?? [];
  switch (pacing) {
    case 'standard':
      return mine;
    case 'accelerated': {
      // keep this year's skills except review weeks, and pull next year's big skills forward
      const early = subject === 'math'
        ? next.filter(s => has(s, 'place-value', 'multi-digit', 'multiplication', 'money', 'time')).slice(0, 9)
        : next.slice(0, 6);
      const core = mine.filter(s => !has(s, 'review'));
      const cut = Math.max(0, core.length + early.length - WEEKS);
      const trimmed = core.slice(0, core.length - cut);
      // the early skills slot in through the last half of the year
      const out = [...trimmed.slice(0, 18)]; let e = 0;
      for (const s of trimmed.slice(18)) { out.push(s); if (e < early.length) out.push(early[e++]); }
      while (e < early.length) out.push(early[e++]);
      return fill(out, subject, grade);
    }
    case 'mastery': {
      if (subject !== 'math') return mine;
      const focus = MASTERY_FOCUS[grade];
      const topic = all.filter(s => has(s, ...focus) && s.grade <= grade + 1 && s.grade >= grade - 1)
        .sort((a, b) => focus.findIndex(t => a.tags.includes(t)) - focus.findIndex(t => b.tags.includes(t)) || a.rank - b.rank);
      return fill(topic.slice(0, 28), subject, grade);
    }
    case 'spiral': {
      // alternate topics: deal this year's skills out by tag, round-robin
      const buckets = new Map<string, Skill[]>();
      for (const s of mine) { const t = s.tags[0] ?? 'x'; if (!buckets.has(t)) buckets.set(t, []); buckets.get(t)!.push(s); }
      const out: Skill[] = []; const lists = [...buckets.values()];
      while (out.length < mine.length) for (const l of lists) { const s = l.shift(); if (s) out.push(s); }
      // keep the order of skills with prerequisites inside one topic, and keep last week's review last
      return fill(out, subject, grade);
    }
    case 'gentle':
      return fill([...prev.slice(-9), ...mine.slice(0, 27)], subject, grade);
  }
}
