// Every course, by subject and grade.
import { Course, GRADES, Grade, SubjectId } from '../core/types';
import { mathCourse } from './math';
import { bibleCourse } from './bible';

const BUILDERS: Partial<Record<SubjectId, (g: Grade) => Course>> = {
  bible: bibleCourse,
  math: mathCourse,
};
const cache = new Map<string, Course>();
export function courseFor(subject: SubjectId, grade: Grade): Course | null {
  const b = BUILDERS[subject]; if (!b) return null;
  const key = subject + grade;
  if (!cache.has(key)) cache.set(key, b(grade));
  return cache.get(key)!;
}
export const SUBJECT_ORDER: SubjectId[] = ['bible', 'phonics', 'reading', 'spelling', 'language', 'math', 'writing', 'science', 'history'];
export const subjectsFor = (g: Grade): SubjectId[] => SUBJECT_ORDER.filter(s => BUILDERS[s] && !(s === 'phonics' && g > 3));
export const ALL_COURSES: Course[] = GRADES.flatMap(g => SUBJECT_ORDER.map(s => courseFor(s, g)).filter((c): c is Course => !!c));
