// List every clip Jessica must record for one grade: npx tsx tools/clips-export.ts 0 [runs]
// Lessons are generated many times so every word and sentence that can come up is found.
import { writeFileSync, readFileSync, readdirSync, statSync } from 'fs';
import { ALL_COURSES } from '../src/curriculum';
import { LINES } from '../src/data/more';
import { planClips, normalize, Clip } from '../src/core/clips';

const grade = +(process.argv[2] ?? 0), runs = +(process.argv[3] ?? 120);
const PRAISE = ['Great job!', "That's right!", 'You got it!', 'Wonderful!', 'Way to go!', 'Excellent!', 'Super!', 'Nice work!'];
const TRY = ['Not quite. Try again!', 'Almost. Try once more!', 'Hmm, look again.'];
const texts = new Set<string>();
const add = (t?: unknown) => { if (typeof t === 'string' && /[A-Za-z0-9]/.test(t)) texts.add(normalize(t)); };
function spoken(it: any) {
  add(it.say); add(it.why); add(it.prompt); add(it.read);
  if (it.k === 'passage' && it.say) add(it.text);
  if (it.k === 'teach') it.steps.forEach((s: any) => add(s.text));
  if (it.k === 'choice') it.choices.forEach((c: any) => add(c.say ?? c.text));
  if (it.k === 'story') it.steps.forEach((s: any) => { add(s.cap); add(s.tell); });
  if (it.k === 'speak') { add(it.word); add(it.sentence); }
  if (it.k === 'tiles') it.tiles.forEach((t: any) => add(t));
  if (it.visual?.v === 'verse') add(it.visual.text);
}
const courses = (ALL_COURSES as any[]).filter(c => c.grade === grade);
for (let r = 0; r < runs; r++) for (const c of courses) for (const u of c.units) for (const l of u.levels) { try { l.make().forEach(spoken); } catch {} }
[...PRAISE, ...TRY, 'Start at the green dot.', 'Okay!', 'I saved your writing for your grown-up to see.', 'You did it!'].forEach(add);
Object.values(LINES).forEach(add);
const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = d + '/' + f; return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
for (const f of [...walk('src'), 'App.tsx']) for (const m of readFileSync(f, 'utf8').matchAll(/say(?:All)?\(\[?\s*['"`]([^'"`$]{3,})['"`]/g)) add(m[1]);
const whole = (s: string) => !/\d/.test(s);
const clips = new Map<string, Clip>();
for (const t of texts) for (const c of planClips(t, whole)) clips.set(c.key, c);
// every number a lesson might say, so no math problem is ever missing one
for (let n = 0; n <= 120; n++) { const c = planClips(String(n), whole)[0]; clips.set(c.key, c); }
const list = [...clips.values()];
writeFileSync(`/tmp/clips_g${grade}.json`, JSON.stringify(list));
console.log(texts.size, 'lines ->', list.length, 'clips,', list.reduce((a, c) => a + c.text.length, 0), 'chars');
