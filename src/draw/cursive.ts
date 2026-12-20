// Cursive: joined words as pen strokes, plus the checks for tracing and writing them.
// Letters are joined into one flowing line the way children are taught; i and j dots and
// t and x crosses come after the word is written.
import { CURSIVE_DATA } from './cursiveData';
import { CURSIVE_DNEALIAN, CURSIVE_MODERN } from './cursiveModern';
import { Pt, Stroke, bbox, dist, pathLen, resample } from './recognize';

const toPts = (flat: number[], dx: number): Stroke => {
  const o: Stroke = [];
  for (let i = 0; i < flat.length; i += 2) o.push({ x: flat[i] + dx, y: flat[i + 1] });
  return o;
};
const SPACE = 0.55;
const JOIN = 0.4;

export type CursiveWord = { strokes: Stroke[]; w: number; x: number };
const cache = new Map<string, CursiveWord>();

/**
 * The school cursive a family uses.
 * Abeka: traditional (Palmer-style) letters with loops and ornate capitals, strong slant.
 * Zaner-Bloser: modern simplified letters, slanted; Q like a 2, wavy cap on F and T.
 * D'Nealian: the same modern lowercase with capitals closer to its print (Q as O with a tail, straight
 * bars on F and T, straight X), and a, c, d, g, o, q starting at the top at the start of a word.
 */
export type CursiveStyle = 'abeka' | 'zaner' | 'dnealian';
export const CURSIVE_STYLES: { id: CursiveStyle; name: string; about: string[] }[] = [
  { id: 'abeka', name: 'Abeka', about: ['Traditional cursive with a strong slant.', 'Loops on tall letters and fancy, curly capitals.', 'Used in many Christian schools.'] },
  { id: 'zaner', name: 'Zaner-Bloser', about: ['Modern, simpler letters with a forward slant.', 'Capital Q looks like a 2, and F and T have a wavy top.', 'Used in many public and private schools.'] },
  { id: 'dnealian', name: "D'Nealian", about: ['Modern letters like Zaner-Bloser, with capitals closer to D\'Nealian print.', 'Q is an O with a tail, F and T have straight tops, and a, c, d, g, o, q start at the top.', 'For children who learned slanted D\'Nealian print.'] },
];
let style: CursiveStyle = 'abeka';
export const cursiveStyle = () => style;
export function setCursiveStyle(s?: CursiveStyle) { style = s ?? 'abeka'; }
// slant: x moved per unit of height. The traditional letters already lean 0.34; the modern ones are upright.
const LEAN: Record<CursiveStyle, number> = { abeka: 0.34, zaner: 0.24, dnealian: 0.26 };
/** Round off the corners of the traditional stroke data so lines look drawn, not jagged. */
function smooth(st: Stroke, rounds = 2): Stroke {
  let a = st;
  for (let r = 0; r < rounds && a.length > 2; r++) {
    const o: Stroke = [a[0]];
    for (let i = 0; i < a.length - 1; i++) {
      const p = a[i], q = a[i + 1];
      o.push({ x: 0.75 * p.x + 0.25 * q.x, y: 0.75 * p.y + 0.25 * q.y }, { x: 0.25 * p.x + 0.75 * q.x, y: 0.25 * p.y + 0.75 * q.y });
    }
    o.push(a[a.length - 1]); a = o;
  }
  return a;
}
/** Can this text be written in cursive with our letters? */
export const cursiveSupports = (text: string) => [...text].every(ch => ch === ' ' || !!CURSIVE_DATA[ch]);

const LOOPED = new Set([...'befhkl']);
const OVALS = new Set([...'acdgoq']);
function modernGlyph(ch: string, use: CursiveStyle) {
  return (use === 'dnealian' && CURSIVE_DNEALIAN[ch]) || CURSIVE_MODERN[ch];
}

/** Traditional letters (Abeka): joined where one letter ends near where the next begins. */
function traditionalWord(text: string): { strokes: Stroke[]; x: number } {
  const main: Stroke[] = [], after: Stroke[] = [];
  let x = 0, prevSpace = true;
  for (const ch of text) {
    if (ch === ' ') { x += SPACE; prevSpace = true; continue; }
    const g = CURSIVE_DATA[ch];
    const strokes = g.s.map(f => toPts(f, x)).filter(s => s.length);
    // the longest stroke is the letter itself; short extra strokes are dots and crosses
    const longest = strokes.reduce((b, s) => (pathLen(s) > pathLen(b) ? s : b), strokes[0]);
    for (const s of strokes) {
      const small = s !== longest && pathLen(s) < 0.6;
      if (small) { after.push(s); continue; }
      const last = main[main.length - 1];
      if (!prevSpace && last && dist(last[last.length - 1], s[0]) < JOIN) main[main.length - 1] = [...last, ...s];
      else main.push(s);
      prevSpace = false;
    }
    x += g.a;
  }
  return { strokes: [...main, ...after].map(st => smooth(st)), x };
}

/**
 * Modern letters (Zaner-Bloser, D'Nealian): each letter begins with an upstroke from the base line.
 * After a letter that ends low the upstroke continues the line; after b, o, v, w (which end at the
 * middle line) the upstroke is skipped and the line runs straight into the next letter.
 */
function modernWord(text: string, use: CursiveStyle): { strokes: Stroke[]; x: number } {
  const main: Stroke[] = [], after: Stroke[] = [];
  let x = 0, prevSpace = true;
  for (const ch of text) {
    if (ch === ' ') { x += SPACE; prevSpace = true; continue; }
    const g = modernGlyph(ch, use);
    if (!g) { // punctuation and anything else: the traditional letter, upright
      const t = CURSIVE_DATA[ch];
      if (t) t.s.forEach(f => after.push(toPts(f, x).map(p => ({ x: p.x - LEAN.abeka * (1 - p.y), y: p.y }))));
      x += t?.a ?? SPACE; prevSpace = false; continue;
    }
    g.s.forEach((f, i) => {
      let s = toPts(f, x);
      if (i > 0 && (s.length < 3 || ch === 't' || ch === 'x' || /[FTX]/.test(ch))) { after.push(s); return; }
      if (i > 0) { main.push(s); return; }
      if (prevSpace && use === 'dnealian' && OVALS.has(ch)) {
        // D'Nealian starts these at the top: drop the upstroke, up to the first sharp turn
        let k = 1; while (k < s.length - 1 && !(s[k].x < s[k - 1].x)) k++;
        s = s.slice(Math.max(0, k - 1));
      }
      const last = main[main.length - 1], end = last?.[last.length - 1];
      if (!prevSpace && end && Math.abs(s[0].x - end.x) < 0.25 && Math.abs(s[0].y - end.y) < 0.6) {
        let k = 0;
        if (LOOPED.has(ch) && end.y < 0.7) while (k < s.length - 1 && s[k].x - x < 0.12) k++;
        else while (k < s.length - 1 && s[k].y > end.y + 0.06) k++;
        main[main.length - 1] = [...last, ...s.slice(k)];
      } else main.push(s);
    });
    prevSpace = false; x += g.a;
  }
  return { strokes: [...main, ...after], x };
}

export function cursiveWord(text: string, use: CursiveStyle = style): CursiveWord {
  const key = use + '|' + text;
  const hit = cache.get(key); if (hit) return hit;
  const built = use === 'abeka' ? traditionalWord(text) : modernWord(text, use);
  const shear = use === 'abeka' ? 0 : LEAN[use];
  const all = built.strokes.map(st => st.map(p => ({ x: p.x + shear * (1 - p.y), y: p.y })));
  const b = bbox(all.flat());
  const word = { strokes: all, w: Math.max(b.x + b.w, built.x * 0.6) - Math.min(0, b.x), x: Math.min(0, b.x) };
  cache.set(key, word);
  return word;
}

const sample = (strokes: Stroke[], step: number) => strokes.flatMap(s => (s.length > 1 && pathLen(s) > step ? resample(s, Math.max(4, Math.round(pathLen(s) / step))) : s));
const minTo = (p: Pt, set: Pt[]) => { let m = Infinity; for (const q of set) { const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2; if (d < m) m = d; } return Math.sqrt(m); };

/**
 * Tracing or fading: her ink must cover the guide and stay near it.
 * Free writing: her word is scaled onto the model word and must match its shape.
 */
export function cursiveOk(ink: Stroke[], text: string, toScreen: (p: Pt) => Pt, unitPx: number, mode: 'trace' | 'fade' | 'free'): { ok: boolean; cover: number; near: number } {
  const word = cursiveWord(text);
  const guide = sample(word.strokes.map(s => s.map(toScreen)), 6);
  let mine = sample(ink.filter(s => s.length > 1), 5);
  if (mine.length < 8) return { ok: false, cover: 0, near: 0 };
  let tol = Math.max(12, unitPx * 0.11);
  if (mode === 'free') {
    // she can write anywhere on the lines and a little bigger or smaller: line her word up with the model
    const gb = bbox(guide), mb = bbox(mine);
    const ratio = (mb.w / Math.max(mb.h, 1)) / (gb.w / Math.max(gb.h, 1));
    if (ratio < 0.55 || ratio > 1.8) return { ok: false, cover: 0, near: 0 };
    const sx = gb.w / Math.max(mb.w, 1), sy = gb.h / Math.max(mb.h, 1);
    mine = mine.map(p => ({ x: gb.x + (p.x - mb.x) * sx, y: gb.y + (p.y - mb.y) * sy }));
    tol = Math.max(10, unitPx * 0.1);
    // tall letters and tails must fall in the same places as the model's (l, b, k above; g, y, p below)
    const top = toScreen({ x: 0, y: 0.32 }).y, low = toScreen({ x: 0, y: 1.12 }).y;
    const cols = Math.max(8, Math.round(gb.w / (unitPx * 0.22)));
    const feat = (set: Pt[]) => [set.some(p => p.y < top) ? 1 : 0, set.some(p => p.y > low) ? 1 : 0];
    const colOf = (set: Pt[], c: number) => set.filter(p => p.x >= gb.x + (gb.w * c) / cols && p.x < gb.x + (gb.w * (c + 1)) / cols);
    const G = Array.from({ length: cols }, (_, c) => colOf(guide, c)), M = Array.from({ length: cols }, (_, c) => feat(colOf(mine, c)));
    let agree = 0, counted = 0;
    for (let c = 0; c < cols; c++) {
      if (!G[c].length) continue;
      counted++;
      const a = feat(G[c]);
      // a column either side is fine: children's slant and spacing differ from the model
      if ([c - 1, c, c + 1].some(k => M[k] && M[k][0] === a[0] && M[k][1] === a[1])) agree++;
    }
    if (counted && agree / counted < 0.86) return { ok: false, cover: 0, near: agree / counted };
  }
  const cover = guide.filter(p => minTo(p, mine) < tol).length / guide.length;
  const near = mine.filter(p => minTo(p, guide) < tol * 1.3).length / mine.length;
  const need = mode === 'free' ? 0.7 : 0.74;
  return { ok: cover >= need && near >= need, cover, near };
}
