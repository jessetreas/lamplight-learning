// Cursive: joined words as pen strokes, plus the checks for tracing and writing them.
// Letters are joined into one flowing line the way children are taught; i and j dots and
// t and x crosses come after the word is written.
import { CURSIVE_DATA } from './cursiveData';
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

/** The school cursive a family uses. Same letters; slant and beginning strokes follow each method. */
export type CursiveStyle = 'abeka' | 'zaner' | 'dnealian';
export const CURSIVE_STYLES: { id: CursiveStyle; name: string; about: string[] }[] = [
  { id: 'abeka', name: 'Abeka', about: ['Traditional cursive with a strong forward slant.', 'Loops on tall letters and fancy capitals.', 'Used in many Christian schools.'] },
  { id: 'zaner', name: 'Zaner-Bloser', about: ['Stands almost straight up and down.', 'Easy to read, close to print.', 'Used in many public schools.'] },
  { id: 'dnealian', name: "D'Nealian", about: ['A gentle slant, between the other two.', "Matches D'Nealian slanted print.", 'For children who learned slanted print first.'] },
];
let style: CursiveStyle = 'abeka';
export const cursiveStyle = () => style;
export function setCursiveStyle(s?: CursiveStyle) { const n = s ?? 'abeka'; style = n; }
// letter data leans about 0.34 (x per unit of height); each method's lean
const LEAN: Record<CursiveStyle, number> = { abeka: 0.34, zaner: 0.1, dnealian: 0.24 };
/** Round off the corners of the stroke data so lines look drawn, not jagged. */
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

export function cursiveWord(text: string, use: CursiveStyle = style): CursiveWord {
  const key = use + '|' + text;
  const hit = cache.get(key); if (hit) return hit;
  const main: Stroke[] = [], after: Stroke[] = [];
  let x = 0, prevSpace = true;
  const shear = LEAN[use] - LEAN.abeka;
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
  const all = [...main, ...after].map(st => smooth(st.map(p => ({ x: p.x + shear * (1 - p.y), y: p.y }))));
  const b = bbox(all.flat());
  const word = { strokes: all, w: Math.max(b.x + b.w, x * 0.6) - Math.min(0, b.x), x: Math.min(0, b.x) };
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
    tol = Math.max(14, unitPx * 0.13);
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
  const need = mode === 'free' ? 0.66 : 0.74;
  return { ok: cover >= need && near >= need, cover, near };
}
