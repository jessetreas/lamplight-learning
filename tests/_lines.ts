// Export every line the narrator says, for recording. Lines that change every time (random numbers)
// are left to the device voice; a line is kept if it shows up in at least 2 of 6 generations.
import { writeFileSync } from 'fs';
import { ALL_COURSES } from '../src/curriculum';
const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
function lineId(text: string) {
  const str = normalize(text);
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
const PRAISE = ['Great job!', "That's right!", 'You got it!', 'Wonderful!', 'Way to go!', 'Excellent!', 'Super!', 'Nice work!'];
const TRY = ['Not quite. Try again!', 'Almost. Try once more!', 'Hmm, look again.'];
const count = new Map<string, number>();
const add = (set: Set<string>, t?: unknown) => { if (typeof t === 'string' && /[A-Za-z]/.test(t)) set.add(normalize(t)); };
function spoken(it: any, set: Set<string>) {
  add(set, it.say); add(set, it.why); add(set, it.prompt); add(set, it.read);
  if (it.k === 'passage' && it.say) add(set, it.text);
  if (it.k === 'teach') it.steps.forEach((s: any) => add(set, s.text));
  if (it.k === 'choice') it.choices.forEach((c: any) => add(set, c.say ?? c.text));
  if (it.k === 'story') it.steps.forEach((s: any) => { add(set, s.cap); add(set, s.tell); });
  if (it.k === 'speak') { add(set, it.word); add(set, it.sentence); }
  if (it.k === 'tiles') it.tiles.forEach((t: any) => add(set, t));
  if (it.visual?.v === 'verse') add(set, it.visual.text);
}
for (let run = 0; run < 6; run++) {
  const set = new Set<string>();
  for (const c of ALL_COURSES) for (const u of c.units) for (const l of u.levels) for (const it of l.make()) spoken(it, set);
  for (const t of set) count.set(t, (count.get(t) ?? 0) + 1);
}
const lines = [...count.entries()].filter(([, n]) => n >= 2).map(([t]) => t);
for (const t of [...PRAISE, ...TRY, 'Start at the green dot.', 'Okay!', 'I saved your writing for your grown-up to see.']) lines.push(normalize(t));
import { LINES } from '../src/data/more';
import { readFileSync, readdirSync, statSync } from 'fs';
for (const t of Object.values(LINES)) lines.push(normalize(t));
// literal lines the screens say
const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = d + '/' + f; return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
for (const f of [...walk('src'), 'App.tsx']) for (const m of readFileSync(f, 'utf8').matchAll(/say(?:All)?\(\[?\s*['"]([^'"]{3,})['"]/g)) if (/\s/.test(m[1])) lines.push(normalize(m[1]));
const uniq = [...new Set(lines)];
writeFileSync('/tmp/lines.json', JSON.stringify(uniq.map(t => ({ id: lineId(t), text: t }))));
console.log(uniq.length, 'lines', uniq.reduce((t, s) => t + s.length, 0), 'chars');
