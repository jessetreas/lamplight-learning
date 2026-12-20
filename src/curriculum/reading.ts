// Reading, kindergarten to 5th grade: one story or passage a week, with comprehension questions,
// skill drills and reading aloud. Genres rotate: stories, fables, biographies, nonfiction, poetry.
import { Course, Grade } from '../core/types';
import { Week, yearCourse } from './year';
import { readWeek } from './readingKit';
import { focusFor } from './readingSkills';
import { G1_READ, G2_READ, K_READ } from './readingK2';
import { G3_READ } from './reading3';
import { G4_READ } from './reading4';
import { G5_READ } from './reading5';

const UPPER = ['main', 'cause', 'fact', 'infer', 'genre', 'purpose'];
const K_KINDS = ['sequence', 'infer'], G1_KINDS = ['main', 'sequence', 'cause', 'infer'], G2_KINDS = ['main', 'sequence', 'cause', 'fact', 'infer', 'genre', 'purpose'];
export const READING_WEEKS: Partial<Record<Grade, Week[]>> = {
  0: K_READ.map((p, i) => readWeek(p, K_KINDS, true, focusFor(0, i))),
  1: G1_READ.map((p, i) => readWeek(p, G1_KINDS, true, focusFor(1, i))),
  2: G2_READ.map((p, i) => readWeek(p, G2_KINDS, true, focusFor(2, i))),
  3: G3_READ.map((p, i) => readWeek(p, UPPER, false, focusFor(3, i))),
  4: G4_READ.map((p, i) => readWeek(p, UPPER, false, focusFor(4, i))),
  5: G5_READ.map((p, i) => readWeek(p, UPPER, false, focusFor(5, i))),
};
export const readingCourse = (g: Grade): Course => yearCourse('reading', g, 'Reading', `rd${g}`, READING_WEEKS[g] ?? []);
