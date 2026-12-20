// Checks what Whitlee drew for one instruction step.
// Pure geometry, no network: works offline on the iPad and runs in node tests.

export type Pt = { x: number; y: number };
export type Stroke = Pt[];
export type ShapeKind = 'circle' | 'square' | 'triangle' | 'line';
export type Kind = ShapeKind | 'digit' | 'letter';

export type Item = {
  kind: Kind;
  digit?: number;
  hull: Pt[];
  box: { x: number; y: number; w: number; h: number };
  center: Pt;
  points: Pt[];
  strokes: Stroke[];
};

export type Relation = 'through' | 'around' | 'inside' | 'under' | 'rightOf' | 'leftOf' | 'above';

/* ---------------- basic geometry ---------------- */
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const pathLen = (s: Pt[]) => s.reduce((t, p, i) => (i ? t + dist(s[i - 1], p) : 0), 0);

export function bbox(pts: Pt[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { if (p.x < x0) x0 = p.x; if (p.y < y0) y0 = p.y; if (p.x > x1) x1 = p.x; if (p.y > y1) y1 = p.y; }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
export function centroid(pts: Pt[]): Pt {
  let x = 0, y = 0; for (const p of pts) { x += p.x; y += p.y; }
  return { x: x / pts.length, y: y / pts.length };
}
export function convexHull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo: Pt[] = [], up: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function polyArea(h: Pt[]) { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p.x * q.y - q.x * p.y; } return Math.abs(a) / 2; }
function polyPerim(h: Pt[]) { let l = 0; for (let i = 0; i < h.length; i++) l += dist(h[i], h[(i + 1) % h.length]); return l; }
export function inPoly(p: Pt, h: Pt[]) {
  let c = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const a = h[i], b = h[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
function scalePoly(h: Pt[], k: number): Pt[] { const c = centroid(h); return h.map(p => ({ x: c.x + (p.x - c.x) * k, y: c.y + (p.y - c.y) * k })); }

export function resample(s: Pt[], n: number): Pt[] {
  const L = pathLen(s); if (L === 0 || s.length < 2) return Array.from({ length: n }, () => ({ ...s[0] }));
  const step = L / (n - 1), out: Pt[] = [{ ...s[0] }]; let acc = 0;
  const pts = s.map(p => ({ ...p }));
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= step && d > 0) {
      const t = (step - acc) / d, q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y) };
      out.push(q); pts.splice(i, 0, q); acc = 0;
    } else acc += d;
  }
  while (out.length < n) out.push({ ...s[s.length - 1] });
  return out.slice(0, n);
}

// Ramer-Douglas-Peucker on a closed polygon: how many real corners does the hull have?
function rdp(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts[pts.length - 1];
  let dmax = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], L = dist(a, b);
    const d = L < 1e-6 ? dist(p, a) : Math.abs((b.y - a.y) * p.x - (b.x - a.x) * p.y + b.x * a.y - b.y * a.x) / L;
    if (d > dmax) { dmax = d; idx = i; }
  }
  if (dmax > eps) return rdp(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdp(pts.slice(idx), eps));
  return [a, b];
}
function cornerCount(hull: Pt[], eps: number) {
  if (hull.length < 4) return hull.length;
  // start from the point farthest from the centroid so the split lands on a corner
  const c = centroid(hull); let s = 0;
  hull.forEach((p, i) => { if (dist(p, c) > dist(hull[s], c)) s = i; });
  const ring = hull.slice(s).concat(hull.slice(0, s + 1));
  // ring dense enough for rdp
  const dense: Pt[] = [];
  for (let i = 0; i < ring.length - 1; i++) for (let t = 0; t < 8; t++) dense.push({ x: ring[i].x + (ring[i + 1].x - ring[i].x) * t / 8, y: ring[i].y + (ring[i + 1].y - ring[i].y) * t / 8 });
  dense.push(ring[ring.length - 1]);
  let simp = rdp(dense, eps).slice(0, -1);
  // merge corners that sit very close together
  simp = simp.filter((p, i) => dist(p, simp[(i + 1) % simp.length]) > eps * 1.2 || simp.length <= 3);
  return simp.length;
}

/* ---------------- shapes ---------------- */
export type ShapeGuess = { kind: ShapeKind | 'scribble'; roundness: number; corners: number; closed: boolean; straight: number };

// finger and pencil input jitters; smooth before measuring ink length
function smooth(s: Stroke, k = 3): Stroke {
  if (s.length < 20) return s;
  return s.map((_, i) => { let x = 0, y = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(s.length - 1, i + k); j++) { x += s[j].x; y += s[j].y; n++; } return { x: x / n, y: y / n }; });
}

/** How far a stroke goes around its own middle, in radians (a full circle is 6.28). */
function turning(st: Stroke): number {
  if (st.length < 4) return 0;
  const c = centroid(st);
  let sum = 0, prev = Math.atan2(st[0].y - c.y, st[0].x - c.x);
  for (let i = 1; i < st.length; i++) {
    const a = Math.atan2(st[i].y - c.y, st[i].x - c.x);
    let d = a - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    sum += d; prev = a;
  }
  return Math.abs(sum);
}

export function guessShape(raw: Stroke[]): ShapeGuess {
  const strokes = raw;
  const pts = strokes.flat();
  const b = bbox(pts), size = Math.max(b.w, b.h, 1);
  const total = strokes.reduce((t, s) => t + pathLen(s), 0);
  const inkSmooth = raw.reduce((t, s) => t + pathLen(smooth(s)), 0);
  // straightness: points close to the line through the two farthest-apart ends
  const first = strokes[0][0], last = strokes[strokes.length - 1][strokes[strokes.length - 1].length - 1];
  const chord = Math.max(dist(first, last), Math.hypot(b.w, b.h) * (strokes.length > 1 ? 0 : 0));
  const straight = strokes.length === 1 ? chord / (total || 1) : 0;
  const thin = Math.min(b.w, b.h) / size;
  if ((strokes.length === 1 && straight > 0.86) || (strokes.length <= 2 && thin < 0.12 && total < size * 1.6)) {
    return { kind: 'line', roundness: 0, corners: 2, closed: false, straight };
  }
  // closed? one stroke must come back near its start; several strokes count as built up
  // children often stop short of the start or loop past it: going most of the way around counts as closed
  const turn = strokes.length === 1 ? turning(strokes[0]) : 0;
  const hull = convexHull(pts);
  const A = polyArea(hull), P = polyPerim(hull);
  const roundness = P > 0 ? (4 * Math.PI * A) / (P * P) : 0;
  const corners = cornerCount(hull, size * 0.09);
  // a round stroke that goes around once or a bit more (stopping short or looping past the start) is a circle
  const roundLoop = turn > 4.9 && turn < 9 && roundness > 0.82;
  const closed = strokes.length > 1 ? true : dist(first, last) < size * 0.38 || roundLoop;
  // a shape that is mostly empty inside its hull is a scribble, not a closed outline
  const coverage = inkSmooth / (P || 1);
  if (!closed || coverage < (roundLoop ? 0.55 : 0.65) || coverage > (roundLoop ? 2.3 : 1.85) || thin < 0.18) return { kind: 'scribble', roundness, corners, closed, straight };
  let kind: ShapeKind;
  if (roundness > 0.885 || (corners >= 6 && roundness > 0.84)) kind = 'circle';
  else if (corners === 3 || roundness < 0.69) kind = 'triangle';
  else if (corners === 4 || corners === 5) kind = 'square';
  else kind = roundness > 0.84 ? 'circle' : roundness > 0.74 ? 'square' : 'triangle';
  return { kind, roundness, corners, closed, straight };
}

/* ---------------- digits: $P point-cloud recognizer ---------------- */
type Cloud = Pt[];
const N = 40;
export function normCloud(strokes: Stroke[]): Cloud {
  const total = strokes.reduce((t, s) => t + Math.max(pathLen(s), 1e-6), 0);
  let pts: Pt[] = [];
  strokes.forEach(s => {
    const n = Math.max(2, Math.round((Math.max(pathLen(s), 1e-6) / total) * N));
    pts = pts.concat(s.length > 1 ? resample(s, n) : [s[0], s[0]]);
  });
  pts = resample(pts, N); // order only matters for spacing; $P is order-free in matching
  const b = bbox(pts), sc = Math.max(b.w, b.h) || 1, c = centroid(pts);
  return pts.map(p => ({ x: (p.x - c.x) / sc, y: (p.y - c.y) / sc }));
}
function cloudDist(a: Cloud, b: Cloud, start: number) {
  const used = new Array(b.length).fill(false); let sum = 0, i = start, w = 1;
  do {
    let min = Infinity, idx = -1;
    for (let j = 0; j < b.length; j++) if (!used[j]) { const d = dist(a[i], b[j]); if (d < min) { min = d; idx = j; } }
    used[idx] = true; sum += w * min; w = 1 - ((i - start + a.length) % a.length) / a.length; i = (i + 1) % a.length;
  } while (i !== start);
  return sum;
}
export function greedy(a: Cloud, b: Cloud) {
  const step = Math.floor(Math.pow(a.length, 0.5)); let min = Infinity;
  for (let i = 0; i < a.length; i += step) min = Math.min(min, cloudDist(a, b, i), cloudDist(b, a, i));
  return min;
}

export const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }; });
export const P = (...xy: number[]): Pt[] => { const o: Pt[] = []; for (let i = 0; i < xy.length; i += 2) o.push({ x: xy[i], y: xy[i + 1] }); return o; };
const D = Math.PI;

// Unit-box templates, y grows downward. Several ways a child writes each one.
export const DIGIT_TEMPLATES: [number, Stroke[]][] = [
  [0, [arc(0.5, 0.5, 0.3, 0.5, -D / 2, 1.5 * D, 24)]],
  [1, [P(0.5, 0, 0.5, 1)]],
  [1, [P(0.3, 0.2, 0.5, 0, 0.5, 1)]],
  [1, [P(0.3, 0.2, 0.5, 0, 0.5, 1), P(0.25, 1, 0.75, 1)]],
  [2, [arc(0.5, 0.3, 0.33, 0.28, -D, 0.2 * D, 12).concat(P(0.1, 1, 0.9, 1))]],
  [2, [P(0.15, 0.2, 0.4, 0, 0.7, 0.02, 0.85, 0.22, 0.7, 0.5, 0.1, 1, 0.9, 1)]],
  [3, [arc(0.45, 0.25, 0.35, 0.25, -0.9 * D, 0.5 * D, 12).concat(arc(0.45, 0.75, 0.38, 0.25, -0.5 * D, 0.9 * D, 12))]],
  [3, [P(0.1, 0, 0.85, 0, 0.4, 0.42).concat(arc(0.45, 0.72, 0.4, 0.28, -0.5 * D, 0.9 * D, 12))]],
  [4, [P(0.65, 0, 0.05, 0.65, 0.95, 0.65), P(0.7, 0.25, 0.7, 1)]],
  [4, [P(0.15, 0, 0.12, 0.55, 0.9, 0.55), P(0.72, 0, 0.72, 1)]],
  [4, [P(0.15, 0, 0.12, 0.55, 0.9, 0.55, 0.72, 0.55, 0.72, 0, 0.72, 1)]],
  [5, [P(0.85, 0, 0.2, 0, 0.15, 0.45).concat(arc(0.48, 0.7, 0.38, 0.28, -0.75 * D, 0.85 * D, 14))]],
  [5, [P(0.2, 0, 0.15, 0.45).concat(arc(0.48, 0.7, 0.38, 0.28, -0.75 * D, 0.85 * D, 14)), P(0.2, 0, 0.85, 0)]],
  [6, [P(0.75, 0.02, 0.45, 0.15, 0.2, 0.5).concat(arc(0.5, 0.72, 0.3, 0.28, D, 3 * D, 18))]],
  [7, [P(0.1, 0, 0.9, 0, 0.35, 1)]],
  [7, [P(0.1, 0, 0.9, 0, 0.35, 1), P(0.35, 0.5, 0.8, 0.5)]],
  [8, [arc(0.5, 0.25, 0.25, 0.25, 0.5 * D, 2.5 * D, 16).concat(arc(0.5, 0.75, 0.3, 0.25, -0.5 * D, -2.5 * D, 16))]],
  [8, [arc(0.5, 0.25, 0.25, 0.25, 0, 2 * D, 16), arc(0.5, 0.75, 0.3, 0.25, 0, 2 * D, 16)]],
  [9, [arc(0.45, 0.28, 0.3, 0.28, 0, 2 * D, 18).concat(P(0.75, 0.28, 0.72, 1))]],
  [9, [arc(0.45, 0.28, 0.3, 0.28, -0.1 * D, -2.1 * D, 18).concat(P(0.75, 0.25, 0.72, 1))]],
];
const DIGIT_CLOUDS = DIGIT_TEMPLATES.map(([d, s]) => ({ d, c: normCloud(s) }));

export function rankDigits(strokes: Stroke[]): { digit: number; score: number }[] {
  const c = normCloud(strokes), best = new Map<number, number>();
  for (const t of DIGIT_CLOUDS) { const s = greedy(c, t.c); if (s < (best.get(t.d) ?? Infinity)) best.set(t.d, s); }
  // a lone short vertical stroke is a 1 no matter what the clouds say
  return [...best.entries()].map(([digit, score]) => ({ digit, score })).sort((a, b) => a.score - b.score);
}

/* ---------------- items and relations ---------------- */
export function makeItem(strokes: Stroke[], kind: Kind, digit?: number): Item {
  const points = strokes.flat();
  return { kind, digit, strokes, points, hull: convexHull(points), box: bbox(points), center: centroid(points) };
}

function relationOk(rel: Relation, it: Item, ref: Item): boolean {
  const refSize = Math.max(ref.box.w, ref.box.h);
  if (rel === 'through') {
    // the line starts and ends outside the shape and crosses its middle part
    const core = scalePoly(ref.hull, 0.92);
    const s = it.strokes[0], a = s[0], b = s[s.length - 1];
    if (inPoly(a, core) || inPoly(b, core)) return false;
    const inside = resample(s, 80).filter(p => inPoly(p, scalePoly(ref.hull, 0.85))).length;
    return inside >= 2;
  }
  if (rel === 'around') {
    const grown = scalePoly(it.hull, 1.06);
    const outside = ref.hull.filter(p => !inPoly(p, grown)).length;
    return outside <= Math.max(1, Math.floor(ref.hull.length * 0.12)) && Math.max(it.box.w, it.box.h) > refSize * 1.05;
  }
  if (rel === 'inside') {
    const grown = scalePoly(ref.hull, 1.1);
    const inside = it.points.filter(p => inPoly(p, grown)).length / it.points.length;
    return inPoly(it.center, ref.hull) && inside > 0.85 && Math.max(it.box.w, it.box.h) < refSize * 0.95;
  }
  if (rel === 'rightOf' || rel === 'leftOf') {
    // beside it, roughly level with it, not on top of it
    const gap = rel === 'rightOf' ? it.box.x - (ref.box.x + ref.box.w * 0.8) : (ref.box.x + ref.box.w * 0.2) - (it.box.x + it.box.w);
    const level = Math.abs(it.center.y - ref.center.y) < Math.max(ref.box.h, it.box.h) * 0.9;
    return gap > -refSize * 0.05 && level;
  }
  if (rel === 'above') {
    const overlap = Math.min(it.box.x + it.box.w, ref.box.x + ref.box.w) - Math.max(it.box.x, ref.box.x);
    return it.box.y + it.box.h < ref.box.y + ref.box.h * 0.3 && overlap > -refSize * 0.3;
  }
  if (rel === 'under') {
    const bottom = ref.box.y + ref.box.h;
    const overlap = Math.min(it.box.x + it.box.w, ref.box.x + ref.box.w) - Math.max(it.box.x, ref.box.x);
    return it.center.y > bottom - ref.box.h * 0.2 && it.center.y < bottom + ref.box.h * 1.2 && overlap > ref.box.w * 0.35;
  }
  return false;
}

export type StepSpec = {
  kind: Kind; digit?: number; ch?: string; rel?: Relation; ref?: number;
  color?: number;                                  // crayon index she must use
  size?: 'big' | 'small';
  where?: 'left' | 'right' | 'top' | 'bottom';     // part of the page
  count?: number;                                  // several of the same shape in one step
};
export type Ctx = { w: number; h: number; inks?: number[] };
export type Verdict = { ok: boolean; item?: Item; why: string };

/** Split strokes into separate drawings: strokes whose boxes touch belong together. */
export function groupStrokes(strokes: Stroke[]): Stroke[][] {
  const boxes = strokes.map(st => { const b = bbox(st); const m = Math.max(10, Math.max(b.w, b.h) * 0.12); return { x0: b.x - m, y0: b.y - m, x1: b.x + b.w + m, y1: b.y + b.h + m }; });
  const parent = strokes.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < strokes.length; i++) for (let j = i + 1; j < strokes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) parent[find(i)] = find(j);
  }
  const groups = new Map<number, Stroke[]>();
  strokes.forEach((st, i) => { const r = find(i); groups.set(r, [...(groups.get(r) ?? []), st]); });
  return [...groups.values()];
}

/** Strokes belong to one drawing only when they join up (an end touches the other stroke) or mostly overlap.
 *  Shapes that are merely close or touching side by side stay separate. */
function countGroups(strokes: Stroke[]): Stroke[][] {
  const parent = strokes.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const bx = strokes.map(bbox);
  const near = (a: Stroke, b: Stroke, d: number) => [a[0], a[a.length - 1]].some(p => b.some(q => Math.hypot(p.x - q.x, p.y - q.y) < d));
  for (let i = 0; i < strokes.length; i++) for (let j = i + 1; j < strokes.length; j++) {
    const A = bx[i], B = bx[j];
    const d = Math.max(12, Math.max(A.w, A.h, B.w, B.h) * 0.08);
    const ix = Math.max(0, Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x)), iy = Math.max(0, Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y));
    const small = Math.max(1, Math.min(A.w * A.h, B.w * B.h));
    if (ix * iy > small * 0.5 || near(strokes[i], strokes[j], d) || near(strokes[j], strokes[i], d)) parent[find(i)] = find(j);
  }
  const groups = new Map<number, Stroke[]>();
  strokes.forEach((st, i) => { const r = find(i); groups.set(r, [...(groups.get(r) ?? []), st]); });
  return [...groups.values()];
}

function kindOk(step: StepSpec, strokes: Stroke[]): Verdict {
  if (step.kind === 'digit') {
    const r = rankDigits(strokes);
    const pos = r.findIndex(x => x.digit === step.digit);
    // lenient for 5-year-old writing: right digit must be first, or a close second
    const ok = pos === 0 || (pos === 1 && r[1].score - r[0].score < r[0].score * 0.18);
    if (!ok) return { ok: false, why: `looks like ${r[0].digit}` };
    return { ok: true, item: makeItem(strokes, 'digit', step.digit), why: 'ok' };
  }
  if (step.kind === 'letter') {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { writtenOk } = require('./letters') as typeof import('./letters');
    if (!writtenOk(strokes, step.ch!)) return { ok: false, why: 'not that letter' };
    return { ok: true, item: makeItem(strokes, 'letter'), why: 'ok' };
  }
  const g = guessShape(strokes);
  // a box drawn around something may be a rectangle; squares and boxes are the same here
  if (g.kind !== step.kind) return { ok: false, why: `looks like a ${g.kind}` };
  return { ok: true, item: makeItem(strokes, step.kind), why: 'ok' };
}

/** Judge the strokes drawn during one step. `items` holds the items from earlier steps. */
export function judgeStep(step: StepSpec, strokes: Stroke[], items: (Item | undefined)[], ctx?: Ctx): Verdict {
  if (!strokes.length) return { ok: false, why: 'nothing drawn' };
  const all = strokes.flat(); const b = bbox(all);
  if (Math.max(b.w, b.h) < 24) return { ok: false, why: 'too small' };
  let item: Item;
  let partSize = 0;   // for several shapes, "big" or "small" is about each shape, not the whole group
  if (step.count && step.count > 1) {
    // one stroke per shape is the usual way: if every stroke is the shape and the number matches, that is it,
    // even when the shapes touch or sit close together
    const big = strokes.filter(st => { const bb = bbox(st); return Math.max(bb.w, bb.h) >= 20; });
    const each = big.length === step.count && big.every(st => kindOk(step, [st]).ok);
    const groups = each ? big.map(st => [st]) : countGroups(big);
    if (!each) {
      if (groups.length !== step.count) return { ok: false, why: `drew ${groups.length}` };
      for (const g of groups) { const v = kindOk(step, g); if (!v.ok) return v; }
    }
    partSize = Math.max(...groups.map(g => { const bb = bbox(g.flat()); return Math.max(bb.w, bb.h); }));
    item = makeItem(strokes, step.kind);
  } else {
    const v = kindOk(step, strokes);
    if (!v.ok) return v;
    item = v.item!;
  }
  if (step.color !== undefined && ctx?.inks) {
    const used = ctx.inks.filter(c => c === step.color).length;
    if (used < ctx.inks.length * 0.6) return { ok: false, why: 'wrong color' };
  }
  if (ctx && step.size) {
    const m = Math.min(ctx.w, ctx.h), sz = partSize || Math.max(item.box.w, item.box.h);
    if (step.size === 'big' && sz < m * 0.42) return { ok: false, why: 'not big' };
    if (step.size === 'small' && sz > m * 0.25) return { ok: false, why: 'not small' };
  }
  if (ctx && step.where) {
    const c = item.center;
    const ok = step.where === 'left' ? c.x < ctx.w * 0.45 : step.where === 'right' ? c.x > ctx.w * 0.55 : step.where === 'top' ? c.y < ctx.h * 0.45 : c.y > ctx.h * 0.55;
    if (!ok) return { ok: false, why: 'wrong place' };
  }
  if (step.rel && step.ref !== undefined) {
    const ref = items[step.ref];
    if (!ref) return { ok: false, why: 'missing reference' };
    if (!relationOk(step.rel, item, ref)) return { ok: false, why: `not ${step.rel}` };
  }
  return { ok: true, item, why: 'ok' };
}
