// Every course, by subject and grade.
import { Course, GRADES, Grade, SubjectId } from '../core/types';
import { mathCourse } from './math';
import { bibleCourse } from './bible';
import { phonicsCourse, PHONICS_WEEKS } from './phonics';
import { spellingCourse, SPELLING_WEEKS } from './spelling';
import { languageCourse } from './language';
import { readingCourse, READING_WEEKS } from './reading';
import { scienceCourse } from './science';
import { historyCourse } from './history';
import { writingCourse } from './writing';

const BUILDERS: Partial<Record<SubjectId, (g: Grade) => Course>> = {
  bible: bibleCourse,
  math: mathCourse,
  phonics: phonicsCourse,
  spelling: spellingCourse,
  language: languageCourse,
  reading: readingCourse,
  science: scienceCourse,
  history: historyCourse,
  writing: writingCourse,
};
const cache = new Map<string, Course>();
export function courseFor(subject: SubjectId, grade: Grade): Course | null {
  const b = BUILDERS[subject]; if (!b) return null;
  if (subject === 'phonics' && !PHONICS_WEEKS[grade]) return null;
  if (subject === 'spelling' && !SPELLING_WEEKS[grade]) return null;
  if (subject === 'reading' && !READING_WEEKS[grade]) return null;
  const key = subject + grade;
  if (!cache.has(key)) cache.set(key, b(grade));
  return cache.get(key)!;
}
export const SUBJECT_ORDER: SubjectId[] = ['bible', 'phonics', 'reading', 'spelling', 'language', 'math', 'writing', 'science', 'history'];
export const subjectsFor = (g: Grade): SubjectId[] => SUBJECT_ORDER.filter(s => BUILDERS[s] && !(s === 'phonics' && g > 3));
export const ALL_COURSES: Course[] = GRADES.flatMap(g => SUBJECT_ORDER.map(s => courseFor(s, g)).filter((c): c is Course => !!c));
