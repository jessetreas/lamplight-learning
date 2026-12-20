// Run: npx tsx tests/letters.test.ts
import { LOWER, UPPER, DIGIT, writtenOk, tracedOk, rankGlyphs } from '../src/draw/letters';
import { Pt, Stroke, resample } from '../src/draw/recognize';
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const jit = (s: number) => (rnd() - 0.5) * 2 * s;
// a 5-year-old's version: shaky, a bit slanted, uneven size, strokes not quite meeting
function kid(strokes: Stroke[], amt: number): Stroke[] {
  const sx = 120 * (0.8 + rnd() * 0.5), sy = 120 * (0.8 + rnd() * 0.5), slant = jit(0.18), ox = 300 + jit(40), oy = 200 + jit(40);
  return strokes.map(s => {
    const dense = s.length > 2 ? resample(s, Math.max(10, s.length * 2)) : resample(s.length > 1 ? s : [s[0], s[0]], 10);
    const sh = { x: jit(amt * 1.5), y: jit(amt * 1.5) };
    let w = 0;
    return dense.map(p => { w += jit(amt * 0.5); w *= 0.8; return { x: ox + (p.x + p.y * slant + sh.x + w + jit(amt * 0.3)) * sx, y: oy + (p.y + sh.y + w + jit(amt * 0.3)) * sy }; });
  });
}
for (const [name, set] of [['lower', LOWER], ['upper', UPPER], ['digit', DIGIT]] as const) {
  let ok = 0, n = 0, fa = 0, fn = 0; const miss: Record<string, number> = {};
  for (const ch of Object.keys(set)) for (let k = 0; k < 30; k++) {
    const st = kid(set[ch], 0.035);
    n++; if (writtenOk(st, ch)) ok++; else miss[ch] = (miss[ch] ?? 0) + 1;
    // ask for a different letter: should be refused
    const others = Object.keys(set).filter(o => o !== ch); const o = others[Math.floor(rnd() * others.length)];
    fn++; if (writtenOk(st, o)) fa++;
  }
  console.log(name, 'accepted', (ok / n * 100).toFixed(0) + '%', 'wrong letter accepted', (fa / fn * 100).toFixed(1) + '%', 'misses', JSON.stringify(miss));
}
// tracing: on the guide vs a different letter drawn in the same spot
let tok = 0, tn = 0, tfa = 0;
for (const ch of Object.keys(LOWER)) for (let k = 0; k < 15; k++) {
  const map = (p: Pt) => ({ x: 300 + p.x * 160, y: 100 + p.y * 160 });
  const st = LOWER[ch].map(s => (s.length > 2 ? resample(s, 30) : resample([s[0], s[s.length - 1]], 6)).map(p => { const q = map(p); return { x: q.x + jit(9), y: q.y + jit(9) }; }));
  tn++; if (tracedOk(st, ch, map, 160).ok) tok++;
  const other = Object.keys(LOWER)[(Object.keys(LOWER).indexOf(ch) + 7) % 26];
  if (tracedOk(st, other, map, 160).ok) tfa++;
}
console.log('tracing accepted', (tok / tn * 100).toFixed(0) + '%', 'traced a different letter accepted', (tfa / tn * 100).toFixed(1) + '%');
