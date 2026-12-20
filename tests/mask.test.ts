// A word the child has to spell, build or find must never be printed on screen.
import { ALL_COURSES } from '../src/curriculum';
import { shownText } from '../src/play/shown';
let n = 0, bad: string[] = [];
for (const c of ALL_COURSES) for (const u of c.units) for (const l of u.levels) for (const it of l.make()) {
  let target = '';
  if (it.k === 'tiles' && it.joiner === '' && it.answer.every(a => /^[a-z]+$/i.test(a))) target = it.answer.join('');
  if (it.k === 'choice' && /\b(spell|spelled|find|build)\b/i.test(it.say)) target = it.choices[it.answer]?.text ?? '';
  if (!target || target.length < 2) continue;
  n++;
  const shown = shownText(it);
  if (new RegExp(`\\b${target}\\b`, 'i').test(shown) && !(it as any).read) bad.push(`${c.id}: ${shown}`);
}
console.log(`spelling/find items: ${n}, word shown: ${bad.length}`); bad.slice(0, 10).forEach(b => console.log('  ' + b));
if (bad.length) process.exit(1);
