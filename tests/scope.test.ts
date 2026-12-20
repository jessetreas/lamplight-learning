// Scope and sequence: every standard for every grade must be taught by a week of that grade's course.
// Prints each gap; also checks every subject has a course for each grade it should.
import { STANDARDS } from '../src/standards/scope';
import { SKILLS } from '../src/skills/library';
const text = (sk: (typeof SKILLS)[number]) => [sk.week.title, ...(sk.week.tags ?? []), ...(sk.week.days ?? [])].join(' | ');
let gaps = 0;
const bySub: Record<string, number> = {};
for (const st of STANDARDS) {
  const weeks = SKILLS.filter(s => s.subject === st.subject && s.grade === st.grade);
  const hit = weeks.filter(w => st.match.test(text(w)));
  if (!hit.length) { gaps++; bySub[st.subject] = (bySub[st.subject] ?? 0) + 1; console.log(`✗ ${st.subject} ${st.grade} [${st.strand}] ${st.text}`); }
}
console.log(`${STANDARDS.length} standards, ${gaps} gaps`, JSON.stringify(bySub));
process.exit(gaps ? 1 : 0);
