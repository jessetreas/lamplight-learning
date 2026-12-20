// The master library: every skill (one week of learning) in every subject, K to 5th grade.
// Curricula never hold content; they are lists of these skill ids in order.
import { Grade, GRADES, SubjectId } from '../core/types';
import { Week } from '../curriculum/year';
import { MATH_WEEKS } from '../curriculum/math';
import { BIBLE_WEEKS } from '../curriculum/bible';
import { PHONICS_WEEKS } from '../curriculum/phonics';
import { SPELLING_WEEKS } from '../curriculum/spelling';
import { LANGUAGE_WEEKS } from '../curriculum/language';
import { READING_WEEKS } from '../curriculum/reading';
import { SCIENCE_WEEKS } from '../curriculum/science';
import { HISTORY_WEEKS } from '../curriculum/history';
import { WRITING_WEEKS } from '../curriculum/writing';

export type Skill = {
  id: string;
  subject: SubjectId;
  /** the grade Lamplight's own curriculum teaches it in */
  grade: Grade;
  /** position in Lamplight's order for that subject and grade (0-35) */
  index: number;
  /** position across the whole subject, K to 5th */
  rank: number;
  title: string;
  tags: string[];
  /** skills that should be mastered first */
  prereqs: string[];
  week: Week;
};

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

/** Topic tags read from a math skill's title. Publisher pacing maps choose skills by these. */
const MATH_TAGS: [RegExp, string][] = [
  [/count|numbers (to|11)|number words|one more|ten more|before and after|bigger and smaller|greater than|compare|odd and even|tally/i, 'number-sense'],
  [/plac|tens and ones|which place|hundreds|thousand|million|expanded|powers of 10/i, 'place-value'],
  [/round|estimat/i, 'rounding'],
  [/add|plus|doubles|making 10|fact famil|missing number|three numbers/i, 'addition'],
  [/subtract|taking away|counting back/i, 'subtraction'],
  [/regroup|big numbers|three-digit|two-digit/i, 'multi-digit'],
  [/times|multipl|groups of|arrays|what multiplication/i, 'multiplication'],
  [/divi|sharing|remainder/i, 'division'],
  [/fraction|halves|thirds|fourths|mixed numbers|simplest|unlike/i, 'fractions'],
  [/decimal|tenths/i, 'decimals'],
  [/percent|ratio/i, 'percent'],
  [/coin|money|change|penny/i, 'money'],
  [/time|clock|hour|minute|elapsed|a\.m\./i, 'time'],
  [/calendar|days of the week|months/i, 'calendar'],
  [/inch|feet|centimet|measur|metric|liquid|weigh|heav|temperature|customary/i, 'measurement'],
  [/shape|solid|angle|lines|circle|triangle|area|perimeter|volume|coordinate|sides/i, 'geometry'],
  [/graph|plot|average|mean|probability/i, 'data'],
  [/pattern|ordinal|first, second|skip|count by/i, 'patterns'],
  [/roman/i, 'roman'],
  [/story|two-step|problem solving|multi-step/i, 'word-problems'],
  [/order of operations|exponent|expression|integer|prime|gcf|divisib|factor/i, 'pre-algebra'],
  [/review|speed/i, 'review'],
];
const tagsFor = (subject: SubjectId, w: Week): string[] => {
  if (w.tags) return w.tags;
  if (subject === 'math') { const t = MATH_TAGS.filter(([r]) => r.test(w.title)).map(([, n]) => n); return t.length ? t : ['other']; }
  return [subject];
};

const SOURCES: Partial<Record<SubjectId, Partial<Record<Grade, Week[]>>>> = {
  math: MATH_WEEKS,
  bible: BIBLE_WEEKS,
  phonics: PHONICS_WEEKS,
  spelling: SPELLING_WEEKS,
  language: LANGUAGE_WEEKS,
  reading: READING_WEEKS,
  science: SCIENCE_WEEKS,
  history: HISTORY_WEEKS,
  writing: WRITING_WEEKS,
};

export const SKILLS: Skill[] = [];
export const SKILL: Record<string, Skill> = {};
export const BY_SUBJECT: Partial<Record<SubjectId, Skill[]>> = {};

for (const [subject, byGrade] of Object.entries(SOURCES) as [SubjectId, Partial<Record<Grade, Week[]>>][]) {
  const list: Skill[] = [];
  for (const g of GRADES) {
    const weeks = byGrade[g]; if (!weeks) continue;
    weeks.forEach((w, i) => {
      let id = `${subject}.${g}.${slug(w.title)}`;
      if (SKILL[id]) { let n = 2; while (SKILL[`${id}-${n}`]) n++; id = `${id}-${n}`; }
      w.id = id;
      const prev = list[list.length - 1];
      const sk: Skill = { id, subject, grade: g, index: i, rank: list.length, title: w.title, tags: tagsFor(subject, w), prereqs: prev ? [prev.id] : [], week: w };
      SKILL[id] = sk; list.push(sk); SKILLS.push(sk);
    });
  }
  BY_SUBJECT[subject] = list;
}
export const skillsFor = (subject: SubjectId, grade: Grade) => (BY_SUBJECT[subject] ?? []).filter(s => s.grade === grade);
export const subjectHasGrade = (subject: SubjectId, grade: Grade) => skillsFor(subject, grade).length > 0;
