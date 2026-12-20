// Run: npx tsx tests/recognize.test.ts
// Synthetic "kid" strokes: wobbly, uneven, rotated a little, drawn at different sizes.
import { guessShape, rankDigits, judgeStep, makeItem, Stroke, Pt } from '../src/draw/recognize';

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const jit = (s: number) => (rnd() - 0.5) * 2 * s;

function wobble(pts: Pt[], amt: number, cx: number, cy: number, scale: number, rot: number): Stroke {
  const out: Stroke = [];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let t = 0; t < 6; t++) {
      const x = pts[i].x + (pts[i + 1].x - pts[i].x) * t / 6, y = pts[i].y + (pts[i + 1].y - pts[i].y) * t / 6;
      out.push({ x, y });
    }
  }
  out.push(pts[pts.length - 1]);
  let w = 0;
  return out.map(p => {
    w += jit(amt * 0.4); w *= 0.85;
    const x = (p.x - 0.5) * scale, y = (p.y - 0.5) * scale;
    return { x: cx + x * Math.cos(rot) - y * Math.sin(rot) + w * scale + jit(amt) * scale, y: cy + x * Math.sin(rot) + y * Math.cos(rot) + w * scale + jit(amt) * scale };
  });
}
const circ = (squash = 1): Pt[] => Array.from({ length: 30 }, (_, i) => { const t = -Math.PI / 2 + 2.15 * Math.PI * i / 29; return { x: 0.5 + 0.5 * Math.cos(t), y: 0.5 + 0.5 * squash * Math.sin(t) }; });
const sq: Pt[] = [{ x: 0, y: 0 }, { x: 1, y: 0.03 }, { x: 0.98, y: 1 }, { x: 0.02, y: 0.97 }, { x: 0.03, y: 0.05 }];
const rect: Pt[] = [{ x: 0, y: 0.2 }, { x: 1, y: 0.2 }, { x: 1, y: 0.8 }, { x: 0, y: 0.8 }, { x: 0, y: 0.22 }];
const tri: Pt[] = [{ x: 0.5, y: 0 }, { x: 1, y: 0.9 }, { x: 0, y: 0.9 }, { x: 0.48, y: 0.04 }];
const tri2: Pt[] = [{ x: 0.1, y: 0 }, { x: 0.9, y: 0.95 }, { x: 0.05, y: 0.9 }, { x: 0.1, y: 0.05 }];
const line: Pt[] = [{ x: 0, y: 0.5 }, { x: 1, y: 0.55 }];

const results: Record<string, { ok: number; n: number }> = {};
function rec(name: string, ok: boolean) { (results[name] ||= { ok: 0, n: 0 }).n++; if (ok) results[name].ok++; }

for (let k = 0; k < 60; k++) {
  const s = 120 + rnd() * 300, cx = 500 + jit(200), cy = 400 + jit(150), r = jit(0.35), a = 0.02 + rnd() * 0.03;
  rec('circle', guessShape([wobble(circ(0.8 + rnd() * 0.3), a, cx, cy, s, r)]).kind === 'circle');
  rec('square', guessShape([wobble(sq, a, cx, cy, s, r)]).kind === 'square');
  rec('rectangle->square', guessShape([wobble(rect, a, cx, cy, s, r)]).kind === 'square');
  rec('triangle', guessShape([wobble(rnd() > 0.5 ? tri : tri2, a, cx, cy, s, r)]).kind === 'triangle');
  rec('line', guessShape([wobble(line, a * 0.6, cx, cy, s, r * 3)]).kind === 'line');
  // triangle drawn as three separate strokes
  const t3 = [wobble([tri[0], tri[1]], a, cx, cy, s, r), wobble([tri[1], tri[2]], a, cx, cy, s, r), wobble([tri[2], tri[0]], a, cx, cy, s, r)];
  rec('triangle 3 strokes', guessShape(t3).kind === 'triangle');
  const s4 = [wobble([sq[0], sq[1]], a, cx, cy, s, r), wobble([sq[1], sq[2]], a, cx, cy, s, r), wobble([sq[2], sq[3]], a, cx, cy, s, r), wobble([sq[3], sq[4]], a, cx, cy, s, r)];
  rec('square 4 strokes', guessShape(s4).kind === 'square');
}

// Digits written the way kids do (own shapes, not the templates)
const kidDigits: [number, () => Pt[][]][] = [
  [1, () => [[{ x: 0.52, y: 0 }, { x: 0.48, y: 1 }]]],
  [2, () => [[{ x: 0.1, y: 0.3 }, { x: 0.3, y: 0.05 }, { x: 0.65, y: 0 }, { x: 0.9, y: 0.25 }, { x: 0.6, y: 0.6 }, { x: 0.05, y: 0.95 }, { x: 0.95, y: 1 }]]],
  [3, () => [[{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0 }, { x: 0.85, y: 0.15 }, { x: 0.8, y: 0.38 }, { x: 0.4, y: 0.5 }, { x: 0.85, y: 0.62 }, { x: 0.9, y: 0.85 }, { x: 0.5, y: 1 }, { x: 0.1, y: 0.88 }]]],
  [4, () => [[{ x: 0.2, y: 0 }, { x: 0.1, y: 0.6 }, { x: 0.9, y: 0.6 }], [{ x: 0.7, y: 0.05 }, { x: 0.68, y: 1 }]]],
  [5, () => [[{ x: 0.2, y: 0 }, { x: 0.15, y: 0.45 }, { x: 0.6, y: 0.4 }, { x: 0.9, y: 0.65 }, { x: 0.75, y: 0.95 }, { x: 0.3, y: 1 }, { x: 0.05, y: 0.85 }], [{ x: 0.2, y: 0 }, { x: 0.9, y: 0.02 }]]],
  [6, () => [[{ x: 0.8, y: 0 }, { x: 0.4, y: 0.2 }, { x: 0.15, y: 0.6 }, { x: 0.3, y: 0.95 }, { x: 0.7, y: 0.95 }, { x: 0.8, y: 0.65 }, { x: 0.45, y: 0.5 }, { x: 0.18, y: 0.65 }]]],
  [7, () => [[{ x: 0.05, y: 0.02 }, { x: 0.95, y: 0 }, { x: 0.4, y: 1 }]]],
  [8, () => [Array.from({ length: 41 }, (_, i) => { const t = 2 * Math.PI * i / 40; return { x: 0.5 - 0.3 * Math.sin(2 * t), y: 0.5 - 0.5 * Math.cos(t) }; })]],
  [9, () => { const p: Pt[] = []; for (let i = 0; i <= 20; i++) { const t = 2 * Math.PI * i / 20; p.push({ x: 0.45 + 0.32 * Math.cos(t), y: 0.28 + 0.27 * Math.sin(t) }); } p.push({ x: 0.75, y: 0.6 }, { x: 0.7, y: 1 }); return [p]; }],
];
for (const [d, make] of kidDigits) {
  for (let k = 0; k < 25; k++) {
    const s = 120 + rnd() * 200, cx = 400 + jit(100), cy = 400, r = jit(0.12);
    const strokes = make().map(st => wobble(st, 0.02, cx, cy, s, r));
    const v = judgeStep({ kind: 'digit', digit: d }, strokes, []);
    rec(`digit ${d}`, v.ok);
    // false accept check: the same strokes must NOT pass as a different digit
    const other = (d % 9) + 1;
    rec(`digit ${d} rejected as ${other}`, !judgeStep({ kind: 'digit', digit: other }, strokes, []).ok);
  }
}

// Relations: the exact routine from the spec
{
  const triS = [wobble(tri, 0.015, 400, 400, 200, 0)];
  const triItem = judgeStep({ kind: 'triangle' }, triS, []);
  rec('rel: triangle', triItem.ok);
  const through = [wobble([{ x: -0.6, y: 0.5 }, { x: 1.6, y: 0.55 }], 0.01, 400, 400, 200, 0)];
  rec('rel: line through triangle', judgeStep({ kind: 'line', rel: 'through', ref: 0 }, through, [triItem.item]).ok);
  const beside = [wobble([{ x: 1.3, y: 0 }, { x: 1.35, y: 1 }], 0.01, 400, 400, 200, 0)];
  rec('rel: line beside is not through', !judgeStep({ kind: 'line', rel: 'through', ref: 0 }, beside, [triItem.item]).ok);
  const around = [wobble(circ(1), 0.015, 400, 405, 380, 0)];
  rec('rel: circle around triangle', judgeStep({ kind: 'circle', rel: 'around', ref: 0 }, around, [triItem.item]).ok);
  const smallC = [wobble(circ(1), 0.015, 400, 430, 80, 0)];
  rec('rel: small circle is not around', !judgeStep({ kind: 'circle', rel: 'around', ref: 0 }, smallC, [triItem.item]).ok);
  rec('rel: small circle inside triangle? (inside check)', judgeStep({ kind: 'circle', rel: 'inside', ref: 0 }, smallC, [triItem.item]).ok);
  const three = kidDigits[2][1]().map(s => wobble(s, 0.015, 800, 300, 140, 0));
  const t3 = judgeStep({ kind: 'digit', digit: 3 }, three, []);
  rec('rel: write 3', t3.ok);
  const box = [wobble(sq, 0.012, 800, 300, 230, 0)];
  rec('rel: box around 3', judgeStep({ kind: 'square', rel: 'around', ref: 0 }, box, [t3.item]).ok);
  const boxFar = [wobble(sq, 0.012, 300, 300, 230, 0)];
  rec('rel: box elsewhere is not around 3', !judgeStep({ kind: 'square', rel: 'around', ref: 0 }, boxFar, [t3.item]).ok);
  const under = [wobble([{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }], 0.01, 800, 410, 160, 0)];
  rec('rel: line under 3', judgeStep({ kind: 'line', rel: 'under', ref: 0 }, under, [t3.item]).ok);
  const over = [wobble([{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }], 0.01, 800, 180, 160, 0)];
  rec('rel: line over is not under', !judgeStep({ kind: 'line', rel: 'under', ref: 0 }, over, [t3.item]).ok);
}

let bad = 0;
for (const [k, v] of Object.entries(results)) {
  const pct = Math.round((v.ok / v.n) * 100);
  if (pct < 85) bad++;
  console.log(`${pct < 85 ? 'LOW ' : 'ok  '} ${String(pct).padStart(3)}%  ${k}  (${v.ok}/${v.n})`);
}
console.log(bad ? `\n${bad} checks under 85%` : '\nall checks >= 85%');

// Scribbles and wrong shapes must not pass
{
  const r2: Record<string, number> = {};
  for (let k = 0; k < 60; k++) {
    const z: Pt[] = Array.from({ length: 14 }, () => ({ x: rnd(), y: rnd() }));
    const g = guessShape([wobble(z, 0.02, 400, 400, 250, 0)]).kind;
    r2[g] = (r2[g] || 0) + 1;
  }
  console.log('random scribbles classified as:', r2);
  let wrong = 0, n = 0;
  for (let k = 0; k < 40; k++) {
    const s = 200, a = 0.03;
    if (judgeStep({ kind: 'circle' }, [wobble(sq, a, 400, 400, s, jit(0.3))], []).ok) wrong++; n++;
    if (judgeStep({ kind: 'square' }, [wobble(circ(1), a, 400, 400, s, 0)], []).ok) wrong++; n++;
    if (judgeStep({ kind: 'triangle' }, [wobble(sq, a, 400, 400, s, jit(0.3))], []).ok) wrong++; n++;
    if (judgeStep({ kind: 'square' }, [wobble(tri, a, 400, 400, s, jit(0.3))], []).ok) wrong++; n++;
  }
  console.log(`wrong-shape false accepts: ${wrong}/${n}`);
}
