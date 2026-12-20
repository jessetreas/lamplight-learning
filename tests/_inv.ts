import { SKILLS } from '../src/skills/library';
const by: Record<string, string[]> = {};
for (const s of SKILLS) (by[`${s.subject} ${s.grade}`] ??= []).push(s.week.title);
for (const [k, v] of Object.entries(by)) console.log(`\n## ${k}\n` + v.map((t, i) => `${i + 1}. ${t}`).join(' | '));
