// Every learning path and pacing style must build a playable year from the library.
import { GRADES, Grade } from '../src/core/types';
import type { Child, PacingId, PathId } from '../src/core/profile';
import { BY_SUBJECT } from '../src/skills/library';
import { courseForChild, yearSkills } from '../src/paths/plan';
import { pacedYear } from '../src/paths/pacing';
import { startPlacement, nextProbe, placedAt, probeItems } from '../src/paths/placement';

let fails = 0;
const bad = (m: string) => { fails++; if (fails < 40) console.log('✗ ' + m); };
const child = (grade: Grade, path: PathId, pacing?: PacingId): Child => ({
  id: 't', name: 'Test', grade, world: 'kingdom', voice: 'grace', created: '', levels: {}, treasure: 0, review: {}, log: {},
  plan: { path, daysPerWeek: 5, subjects: { math: { on: true, pacing }, bible: { on: true, pacing } } },
} as Child);

for (const subject of Object.keys(BY_SUBJECT) as import("../src/core/types").SubjectId[]) {
  for (const g of GRADES) {
    if (!BY_SUBJECT[subject]!.some(s => s.grade === g)) continue;
    for (const pacing of ['standard', 'accelerated', 'mastery', 'spiral', 'gentle'] as PacingId[]) {
      const y = pacedYear(subject, g, pacing);
      if (y.length !== 36) bad(`${subject} ${g} ${pacing}: ${y.length} weeks`);
      if (new Set(y.map(s => s.id)).size !== y.length) bad(`${subject} ${g} ${pacing}: repeats a skill`);
    }
    for (const path of ['comprehensive', 'companion', 'homeschool', 'adaptive', 'supplemental'] as PathId[]) {
      const c = child(g, path, 'accelerated');
      const skills = yearSkills(c, subject);
      if (skills.length < 30) bad(`${subject} ${g} ${path}: only ${skills.length} weeks`);
      const course = courseForChild(c, subject);
      const lv = course.units.flatMap(u => u.levels);
      if (new Set(lv.map(l => l.id)).size !== lv.length) bad(`${subject} ${g} ${path}: duplicate station ids`);
      for (const l of lv.slice(0, 40)) if (!l.make().length) bad(`${subject} ${g} ${path} ${l.id}: empty`);
    }
    // placement: a child who gets everything right ends high, everything wrong ends at the start
    for (const allRight of [true, false]) {
      let p = startPlacement(subject, g), n = 0;
      for (;;) { if (!probeItems(subject, p).length) { bad(`${subject} placement: no items at ${p.mid}`); break; } const q = nextProbe(subject, p, allRight ? 3 : 0); if (!q) break; p = q; if (++n > 10) { bad('placement never ends'); break; } }
      const at = placedAt(p), total = BY_SUBJECT[subject]!.length;
      if (allRight && at < total - 8) bad(`${subject} ${g}: perfect placement only reached ${at}/${total}`);
      if (!allRight && at !== 0) bad(`${subject} ${g}: zero-right placement at ${at}`);
    }
  }
}
console.log(`paths checked, ${fails} problems`);
if (fails) process.exit(1);

// every skill can be taught every other way
import { SKILLS } from '../src/skills/library';
import { helpLevel, WAYS } from '../src/skills/help';
let helpFails = 0;
for (const sk of SKILLS) for (let t = 0; t < WAYS.length; t++) {
  const c = { ...child(sk.grade, 'comprehensive'), help: { [sk.id]: { tries: t, last: '', ways: [] } } } as Child;
  const lv = helpLevel(c, `help:${sk.id}`);
  const items = lv?.make() ?? [];
  if (!items.some(i => i.k !== 'teach' && i.k !== 'passage')) { helpFails++; if (helpFails < 10) console.log(`✗ help ${sk.id} way ${t}: nothing to practice`); }
  for (const i of items) if (JSON.stringify(i).match(/NaN|undefined/)) { helpFails++; if (helpFails < 10) console.log(`✗ help ${sk.id} way ${t}: bad text`, JSON.stringify(i).slice(0, 160)); }
}
console.log(`help ways checked, ${helpFails} problems`);
if (helpFails) process.exit(1);
