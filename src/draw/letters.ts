// Ball-and-stick letter shapes, written in stroke order, so the same data draws the
// dotted tracing guide (with a green start dot) and checks what she wrote.
// Lowercase: y 0 = top line, 0.5 = dashed middle line, 1 = base line, 1.4 = below the line.
// Uppercase and numbers: y 0 = top line, 1 = base line.
import { Pt, Stroke, arc, P, DIGIT_TEMPLATES, bbox, dist, greedy, normCloud, resample, pathLen } from './recognize';

const D = Math.PI;
const bowl = (): Pt[] => arc(0.3, 0.75, 0.25, 0.25, -0.2 * D, -2.2 * D, 24);
const hump = (x0: number, w: number): Pt[] => arc(x0 + w / 2, 0.72, w / 2, 0.21, D, 2 * D, 12).concat(P(x0 + w, 1));
const dot = (x: number, y: number): Pt[] => P(x, y, x, y + 0.02);

export const LOWER: Record<string, Stroke[]> = {
  a: [bowl(), P(0.55, 0.5, 0.55, 1)],
  b: [P(0.05, 0, 0.05, 1), arc(0.3, 0.75, 0.25, 0.25, D, -D, 24)],
  c: [arc(0.3, 0.75, 0.25, 0.25, -0.25 * D, -1.75 * D, 20)],
  d: [bowl(), P(0.55, 0, 0.55, 1)],
  e: [P(0.05, 0.75, 0.55, 0.75).concat(arc(0.3, 0.75, 0.25, 0.25, 0, -1.75 * D, 20))],
  f: [arc(0.4, 0.17, 0.15, 0.15, -0.1 * D, -D, 8).concat(P(0.25, 1)), P(0.05, 0.5, 0.47, 0.5)],
  g: [bowl(), P(0.55, 0.5, 0.55, 1.22).concat(arc(0.32, 1.22, 0.23, 0.16, 0, 0.95 * D, 10))],
  h: [P(0.05, 0, 0.05, 1), P(0.05, 0.72).concat(hump(0.05, 0.46))],
  i: [P(0.1, 0.5, 0.1, 1), dot(0.1, 0.25)],
  j: [P(0.35, 0.5, 0.35, 1.22).concat(arc(0.15, 1.22, 0.2, 0.16, 0, 0.95 * D, 10)), dot(0.35, 0.25)],
  k: [P(0.05, 0, 0.05, 1), P(0.45, 0.5, 0.07, 0.77, 0.45, 1)],
  l: [P(0.1, 0, 0.1, 1)],
  m: [P(0.05, 0.5, 0.05, 1), P(0.05, 0.72).concat(hump(0.05, 0.3)), P(0.35, 0.72).concat(hump(0.35, 0.3))],
  n: [P(0.05, 0.5, 0.05, 1), P(0.05, 0.72).concat(hump(0.05, 0.46))],
  o: [arc(0.3, 0.75, 0.25, 0.25, -0.5 * D, -2.5 * D, 24)],
  p: [P(0.05, 0.5, 0.05, 1.4), arc(0.3, 0.75, 0.25, 0.25, D, -D, 24)],
  q: [bowl(), P(0.55, 0.5, 0.55, 1.4)],
  r: [P(0.05, 0.5, 0.05, 1), P(0.05, 0.75).concat(arc(0.26, 0.74, 0.21, 0.2, D, 1.8 * D, 8))],
  s: [arc(0.3, 0.63, 0.22, 0.13, -0.1 * D, -1.5 * D, 12).concat(arc(0.3, 0.88, 0.25, 0.12, -0.5 * D, 0.9 * D, 12))],
  t: [P(0.25, 0.1, 0.25, 1), P(0.05, 0.45, 0.45, 0.45)],
  u: [P(0.05, 0.5, 0.05, 0.78).concat(arc(0.28, 0.78, 0.23, 0.22, D, 0, 10)).concat(P(0.51, 0.5)), P(0.51, 0.5, 0.51, 1)],
  v: [P(0, 0.5, 0.3, 1, 0.6, 0.5)],
  w: [P(0, 0.5, 0.15, 1, 0.3, 0.62, 0.45, 1, 0.6, 0.5)],
  x: [P(0.02, 0.5, 0.55, 1), P(0.55, 0.5, 0.02, 1)],
  y: [P(0.02, 0.5, 0.3, 0.95), P(0.6, 0.5, 0.15, 1.4)],
  z: [P(0.05, 0.5, 0.55, 0.5, 0.05, 1, 0.55, 1)],
  '.': [dot(0.1, 0.97)],
  ',': [P(0.12, 0.95, 0.06, 1.15)],
  '?': [arc(0.25, 0.2, 0.2, 0.18, D, 2.4 * D, 12).concat(P(0.25, 0.62)), dot(0.25, 0.95)],
  '!': [P(0.1, 0, 0.1, 0.7), dot(0.1, 0.95)],
  "'": [P(0.1, 0, 0.08, 0.2)],
  // pre-writing strokes for kindergarten (top line to base line)
  '|': [P(0.1, 0, 0.1, 1)],
  '-': [P(0, 0.5, 0.6, 0.5)],
  '/': [P(0.6, 0, 0, 1)],
  '\\': [P(0, 0, 0.6, 1)],
  '+': [P(0.3, 0.2, 0.3, 0.8), P(0, 0.5, 0.6, 0.5)],
};

export const UPPER: Record<string, Stroke[]> = {
  A: [P(0.37, 0, 0, 1), P(0.37, 0, 0.74, 1), P(0.15, 0.62, 0.59, 0.62)],
  B: [P(0, 0, 0, 1), P(0, 0, 0.33, 0).concat(arc(0.33, 0.25, 0.25, 0.25, -0.5 * D, 0.5 * D, 10)).concat(P(0, 0.5, 0.38, 0.5)).concat(arc(0.38, 0.75, 0.27, 0.25, -0.5 * D, 0.5 * D, 10)).concat(P(0, 1))],
  C: [arc(0.45, 0.5, 0.42, 0.5, -0.25 * D, -1.75 * D, 22)],
  D: [P(0, 0, 0, 1), P(0, 0, 0.28, 0).concat(arc(0.28, 0.5, 0.42, 0.5, -0.5 * D, 0.5 * D, 16)).concat(P(0, 1))],
  E: [P(0, 0, 0, 1), P(0, 0, 0.6, 0), P(0, 0.5, 0.48, 0.5), P(0, 1, 0.6, 1)],
  F: [P(0, 0, 0, 1), P(0, 0, 0.6, 0), P(0, 0.5, 0.48, 0.5)],
  G: [arc(0.45, 0.5, 0.42, 0.5, -0.25 * D, -2 * D, 22).concat(P(0.87, 0.55, 0.5, 0.55))],
  H: [P(0, 0, 0, 1), P(0.7, 0, 0.7, 1), P(0, 0.5, 0.7, 0.5)],
  I: [P(0.35, 0, 0.35, 1), P(0.1, 0, 0.6, 0), P(0.1, 1, 0.6, 1)],
  J: [P(0.55, 0, 0.55, 0.72).concat(arc(0.3, 0.72, 0.25, 0.28, 0, D, 10))],
  K: [P(0, 0, 0, 1), P(0.65, 0, 0.02, 0.55, 0.7, 1)],
  L: [P(0, 0, 0, 1, 0.6, 1)],
  M: [P(0, 1, 0, 0, 0.4, 0.62, 0.8, 0, 0.8, 1)],
  N: [P(0, 1, 0, 0), P(0, 0, 0.7, 1, 0.7, 0)],
  O: [arc(0.45, 0.5, 0.45, 0.5, -0.5 * D, -2.5 * D, 26)],
  P: [P(0, 0, 0, 1), P(0, 0, 0.33, 0).concat(arc(0.33, 0.27, 0.3, 0.27, -0.5 * D, 0.5 * D, 10)).concat(P(0, 0.54))],
  Q: [arc(0.45, 0.5, 0.45, 0.5, -0.5 * D, -2.5 * D, 26), P(0.5, 0.68, 0.88, 1.05)],
  R: [P(0, 0, 0, 1), P(0, 0, 0.33, 0).concat(arc(0.33, 0.27, 0.3, 0.27, -0.5 * D, 0.5 * D, 10)).concat(P(0, 0.54, 0.68, 1))],
  S: [arc(0.4, 0.26, 0.33, 0.24, -0.1 * D, -1.5 * D, 12).concat(arc(0.4, 0.75, 0.38, 0.25, -0.5 * D, 0.88 * D, 12))],
  T: [P(0.35, 0, 0.35, 1), P(0, 0, 0.7, 0)],
  U: [P(0, 0, 0, 0.65).concat(arc(0.37, 0.65, 0.37, 0.35, D, 0, 12)).concat(P(0.74, 0)), P(0.74, 0, 0.74, 1)],
  V: [P(0, 0, 0.4, 1, 0.8, 0)],
  W: [P(0, 0, 0.2, 1, 0.45, 0.3, 0.7, 1, 0.9, 0)],
  X: [P(0, 0, 0.7, 1), P(0.7, 0, 0, 1)],
  Y: [P(0, 0, 0.35, 0.5), P(0.7, 0, 0.35, 0.5, 0.35, 1)],
  Z: [P(0, 0, 0.7, 0, 0, 1, 0.7, 1)],
};

/** Stroke-order shape for a digit (the first template of each). */
export const DIGIT: Record<string, Stroke[]> = {};
for (const [d, s] of DIGIT_TEMPLATES) if (!DIGIT[String(d)]) DIGIT[String(d)] = s;
// the school 4 (open top): down and across, then the tall line from the top
DIGIT['4'] = DIGIT_TEMPLATES.find(([d, s]) => d === 4 && s.length === 2 && s[1][0].y === 0)![1];

export type GlyphClass = 'lower' | 'upper' | 'digit';
export const classOf = (ch: string): GlyphClass => /[0-9]/.test(ch) ? 'digit' : ch === ch.toLowerCase() ? 'lower' : 'upper';
export const glyph = (ch: string): Stroke[] => (classOf(ch) === 'digit' ? DIGIT : classOf(ch) === 'lower' ? LOWER : UPPER)[ch];

/** Glyph extent in its own units (for laying out the guide on the writing lines). */
export function glyphBox(ch: string) {
  const b = bbox(glyph(ch).flat());
  return { x: b.x, y: b.y, w: Math.max(b.w, 0.05), h: b.h };
}

const CLOUDS: Record<GlyphClass, { ch: string; c: ReturnType<typeof normCloud> }[]> = { lower: [], upper: [], digit: [] };
for (const ch of Object.keys(LOWER).filter(c => /^[a-z]$/.test(c))) CLOUDS.lower.push({ ch, c: normCloud(LOWER[ch]) });
for (const ch of Object.keys(UPPER)) CLOUDS.upper.push({ ch, c: normCloud(UPPER[ch]) });
for (const [d, s] of DIGIT_TEMPLATES) CLOUDS.digit.push({ ch: String(d), c: normCloud(s) });

/** Best matches first, within one class (little letters, big letters or numbers). */
export function rankGlyphs(strokes: Stroke[], cls: GlyphClass): { ch: string; score: number }[] {
  const good = strokes.filter(s => s.length > 1);
  if (!good.length) return [];
  const c = normCloud(good), best = new Map<string, number>();
  for (const t of CLOUDS[cls]) { const s = greedy(c, t.c); if (s < (best.get(t.ch) ?? Infinity)) best.set(t.ch, s); }
  return [...best.entries()].map(([ch, score]) => ({ ch, score })).sort((a, b) => a.score - b.score);
}

// Letters that are flips of each other: writing one for the other is the mistake to catch.
const MIRROR: Record<string, string> = { b: 'd', d: 'b', p: 'q', q: 'p', n: 'u', u: 'n', m: 'w', w: 'm', '6': '9', '9': '6', s: 'z', z: 's', S: 'Z', Z: 'S', N: 'Z' };

/** Free writing: is this the letter she was asked for? Lenient, except for flipped letters. */
export function writtenOk(strokes: Stroke[], ch: string): boolean {
  const r = rankGlyphs(strokes, classOf(ch));
  if (!r.length) return false;
  const pos = r.findIndex(x => x.ch === ch);
  if (pos === 0) return true;
  if (pos === 1 && MIRROR[ch] !== r[0].ch && r[1].score - r[0].score < r[0].score * 0.15) return true;
  return false;
}

/**
 * Tracing: her ink must cover the dotted guide and stay near it.
 * `toScreen` maps glyph units to screen points (the same mapping used to draw the guide).
 */
export function tracedOk(strokes: Stroke[], ch: string, toScreen: (p: Pt) => Pt, unitPx: number): { ok: boolean; cover: number; near: number } {
  const ink = strokes.flatMap(s => (s.length > 1 ? resample(s, Math.max(8, Math.round(pathLen(s) / 4))) : s));
  if (ink.length < 4) return { ok: false, cover: 0, near: 0 };
  const guide = glyph(ch).flatMap(s => {
    const scr = s.map(toScreen);
    return scr.length > 1 && pathLen(scr) > 2 ? resample(scr, Math.max(4, Math.round(pathLen(scr) / 6))) : scr;
  });
  const tol = Math.max(12, unitPx * 0.1);
  const minTo = (p: Pt, set: Pt[]) => set.reduce((m, q) => Math.min(m, dist(p, q)), Infinity);
  const cover = guide.filter(p => minTo(p, ink) < tol).length / guide.length;
  const near = ink.filter(p => minTo(p, guide) < tol * 1.3).length / ink.length;
  return { ok: cover >= 0.75 && near >= 0.75, cover, near };
}
