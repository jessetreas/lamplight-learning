// Builds a child's year for one subject from their learning path. Content always comes from the
// skill library; the path only decides which skills and in what order.
import { Course, Grade, SubjectId } from '../core/types';
import type { Child, SubjectPlan } from '../core/profile';
import { BY_SUBJECT, SKILL, Skill, skillsFor } from '../skills/library';
import { yearCourse } from '../curriculum/year';
import { pacedYear } from './pacing';
import { SUBJECT_ORDER } from '../curriculum';

const WEEKS = 36;
export const gradeFor = (child: Child, subject: SubjectId): Grade => (child.plan.subjects[subject]?.grade ?? child.grade) as Grade;

/** Stars on a skill's week check (or its best day), for mastery decisions. */
export function skillStars(child: Child, s: Skill): number {
  const r = child.levels[`${s.id}:d5`] ?? child.levels[`${s.id}:d3`];
  return r?.best ?? 0;
}
export const mastered = (child: Child, s: Skill) => skillStars(child, s) >= 2;
/** How shaky a skill is: misses waiting in review plus missing stars. */
function weakness(child: Child, s: Skill): number {
  const misses = Object.values(child.review).flat().filter(r => r.key.startsWith(s.id)).length;
  const played = [1, 2, 3, 4, 5].some(d => child.levels[`${s.id}:d${d}`]);
  return played ? misses + (3 - skillStars(child, s)) : 0;
}

export function yearSkills(child: Child, subject: SubjectId): Skill[] {
  const plan: SubjectPlan = child.plan.subjects[subject] ?? { on: true };
  const grade = gradeFor(child, subject);
  const base = skillsFor(subject, grade);
  switch (child.plan.path) {
    case 'comprehensive':
      return base;
    case 'companion':
      return pacedYear(subject, grade, plan.pacing ?? 'standard');
    case 'homeschool': {
      const skip = new Set(plan.skip ?? []);
      const order = (plan.order ?? []).map(id => SKILL[id]).filter(Boolean);
      const rest = base.filter(s => !order.includes(s));
      return [...order, ...rest].filter(s => !skip.has(s.id));
    }
    case 'adaptive': {
      const all = BY_SUBJECT[subject] ?? [];
      const start = plan.placedAt ?? all.findIndex(s => s.grade === grade);
      return all.slice(Math.max(0, start)).filter(s => !mastered(child, s)).slice(0, WEEKS);
    }
    case 'supplemental': {
      const weak = base.filter(s => weakness(child, s) > 0).sort((a, b) => weakness(child, b) - weakness(child, a));
      return [...weak, ...base.filter(s => !weak.includes(s))];
    }
  }
}

/** Subjects this child studies, in display order. */
export function childSubjects(child: Child): SubjectId[] {
  return SUBJECT_ORDER.filter(s => {
    const p = child.plan.subjects[s];
    if (p && p.on === false) return false;
    if (child.plan.path === 'supplemental' && !p?.on) return false;
    return skillsFor(s, gradeFor(child, s)).length > 0 || child.plan.path === 'adaptive' && (BY_SUBJECT[s]?.length ?? 0) > 0;
  });
}

export function courseForChild(child: Child, subject: SubjectId): Course {
  const skills = yearSkills(child, subject);
  const title = subject[0].toUpperCase() + subject.slice(1);
  return yearCourse(subject, gradeFor(child, subject), title, `${subject}${child.id}`, skills.map(s => s.week));
}
/** Weeks before the school's current week are open right away (School Companion). */
export const firstOpenWeek = (child: Child, subject: SubjectId) =>
  child.plan.path === 'companion' ? child.plan.subjects[subject]?.startWeek ?? 1 : 1;
