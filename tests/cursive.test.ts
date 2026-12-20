// Cursive checks: the model word passes as traced and as written freely (with wobble and at another size),
// a different word does not pass as free writing, and every letter has strokes.
import { cursiveOk, cursiveWord, cursiveSupports } from '../src/draw/cursive';
import { CURSIVE_DATA } from '../src/draw/cursiveData';
let bad = 0;
const fail = (m: string) => { bad++; console.log('✗', m); };
for (const ch of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ') if (!CURSIVE_DATA[ch]?.s.length) fail('no strokes for ' + ch);
const U = 120, map = (p: { x: number; y: number }) => ({ x: 40 + p.x * U, y: 60 + p.y * U });
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
const words = ['a', 'cat', 'Jesus', 'love', 'kind', 'praise', 'Grace', 'tiny', 'Amen', 'God is good', 'Psalm', 'quiet', 'xylophone', 'zebra', 'bow'];
let falsePass = 0, tries = 0;
for (const w of words) {
  if (!cursiveSupports(w)) fail('unsupported ' + w);
  const strokes = cursiveWord(w).strokes.map(s => s.map(map));
  const wobble = strokes.map(s => s.map(p => ({ x: p.x + rnd() * 10, y: p.y + rnd() * 10 })));
  const t = cursiveOk(wobble, w, map, U, 'trace'); if (!t.ok) fail(`trace ${w} ${t.cover.toFixed(2)} ${t.near.toFixed(2)}`);
  const big = strokes.map(s => s.map(p => ({ x: 300 + p.x * 1.25 + rnd() * 14, y: 20 + p.y * 1.2 + rnd() * 14 })));
  const f = cursiveOk(big, w, map, U, 'free'); if (!f.ok) fail(`free ${w} ${f.cover.toFixed(2)} ${f.near.toFixed(2)}`);
  // a child's own hand: less slant, uneven spacing
  const own = strokes.map(s => s.map(p => { const t = (p.x - 40) / U; return { x: 200 + p.x * 0.9 + (p.y - 60) * 0.18 + Math.sin(t * 2.1) * 9 + rnd() * 10, y: 30 + p.y * 1.05 + rnd() * 10 }; }));
  const o2 = cursiveOk(own, w, map, U, 'free'); if (!o2.ok) fail(`own hand ${w} ${o2.cover.toFixed(2)} ${o2.near.toFixed(2)}`);
  for (const o of words) if (o !== w && o.length === w.length) { tries++; if (cursiveOk(cursiveWord(o).strokes.map(s => s.map(map)), w, map, U, 'free').ok) { falsePass++; console.log('  passes as other:', o, 'for', w); } }
  const empty = cursiveOk([], w, map, U, 'trace'); if (empty.ok) fail('empty passes ' + w);
}
console.log(`cursive: ${words.length} words, ${falsePass}/${tries} wrong words accepted, ${bad} problems`);
process.exit(bad ? 1 : 0);
