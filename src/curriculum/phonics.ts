// Phonics, kindergarten to 3rd grade: letter sounds, short vowels, blends and digraphs,
// silent e, vowel teams, bossy r, endings, then syllables, prefixes, suffixes and roots.
// Built from the shared word bank, so each week's spelling uses the same pattern.
import { Course, Grade, Item, mc, one, pick, rnd, shuffle } from '../core/types';
import { PICS } from '../data/pictures';
import { Day, Week, yearCourse } from './year';
import { G1_PATTERNS, G2_PATTERNS, G3_PATTERNS, K_FAMILIES, LETTER_WEEKS, PIC, Pattern, SIGHT } from './words';

const ALL_PATTERNS = [...K_FAMILIES, ...G1_PATTERNS, ...G2_PATTERNS, ...G3_PATTERNS];
const clean = (w: string) => w.replace(/[^A-Za-z']/g, '');
const otherWords = (p: Pattern, n: number) => pick(ALL_PATTERNS.filter(x => x.grade <= p.grade && x.id !== p.id).flatMap(x => x.words), n);
const U = (l: string) => l.toUpperCase();

/* ---------- letters (kindergarten) ---------- */
const picsFor = (l: string) => PICS.filter(x => x.s === l);
function letterItems(letters: string[], d: Day): Item[] {
  const out: Item[] = [];
  for (const l of letters) {
    const mine = picsFor(l), others = PICS.filter(x => x.s !== l);
    if (mine.length >= 2) {
      const right = one(mine), wrong = pick(others, d === 1 ? 1 : 2);
      const opts = shuffle([right, ...wrong]);
      out.push({ k: 'choice', say: `Which picture starts with the letter ${U(l)}?`, read: `${U(l)} ${l}`, choices: opts.map(o => ({ visual: { v: 'emoji', items: [o.e], size: 90 }, say: o.name })), answer: opts.indexOf(right) });
      const pic = one(mine);
      out.push(mc(`What letter does ${pic.name} start with?`, `${U(l)}${l}`, pick('abcdefghijklmnoprstuvw'.split('').filter(x => x !== l), 2).map(x => U(x) + x), { visual: { v: 'emoji', items: [pic.e], size: 120 } }));
      if (d >= 2) out.push({ k: 'hunt', say: `Tap every picture that starts with ${U(l)}.`, label: `${U(l)} ${l}`, cards: shuffle([...pick(mine, 3), ...pick(others, 3)]).map(x => ({ e: x.e, name: x.name, yes: x.s === l })) });
    }
    out.push(mc(`Find the lowercase ${U(l)}.`, l, pick('abdegmnpqrstuh'.split('').filter(x => x !== l), 2), { read: U(l) }));
    out.push(mc(`Find the capital ${U(l)}.`, U(l), pick('ABDEGMNPRSTUH'.split('').filter(x => x !== U(l)), 2), { read: l }));
  }
  return shuffle(out).slice(0, 4 + d * 2);
}

/* ---------- word patterns (kindergarten to 3rd grade) ---------- */
function splitChunks(w: string): string[] {
  if (w.length <= 6) return w.split('');
  const parts = w.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy]))?/gi) ?? [w];
  const joined = parts.join('');
  if (joined.length < w.length) parts.push(w.slice(joined.length));
  return parts.filter(Boolean);
}
const hearPick = (p: Pattern, d: Day): Item => { const w = one(p.words); return mc(`Find the word ${clean(w)}.`, w, [...otherWords(p, 1), ...pick(p.words.filter(x => x !== w), d === 1 ? 1 : 2)]); };
const build = (p: Pattern): Item => {
  const ok = p.words.filter(x => !/[A-Z.'-]/.test(x));
  const w = clean(ok.length ? one(ok) : p.words[0]);
  const ans = splitChunks(w.toLowerCase());
  const extra = ans.length <= 6 ? pick('abcdefghilmnoprstu'.split(''), 2) : [];
  return { k: 'tiles', say: `Build the word ${w}.`, answer: ans, tiles: shuffle([...ans, ...extra]), joiner: '', hear: w, visual: PIC[w] ? { v: 'emoji', items: [PIC[w]], size: 100 } : undefined };
};
const picMatch = (p: Pattern): Item | null => {
  const withPic = p.words.filter(w => PIC[w]); if (!withPic.length) return null;
  const w = one(withPic);
  return mc('Which word matches the picture?', w, [...pick(p.words.filter(x => x !== w), 1), ...otherWords(p, 1)], { visual: { v: 'emoji', items: [PIC[w]], size: 130 } });
};
const rhyme = (p: Pattern): Item | null => {
  if (p.grade > 1 || !/family|families/.test(p.title)) return null;
  const [a, b] = pick(p.words, 2);
  return mc(`Which word rhymes with ${a}?`, b, otherWords(p, 2), { read: a });
};
const readAloud = (p: Pattern): Item => ({ k: 'speak', word: clean(one(p.words)) });
// Patterns that are not letters get their own wording (not "with soft or c or g").
const HUNT: Record<string, string> = { 'soft c g': 'Tap every word with a soft c or g.', "'": 'Tap every contraction.', 'two words': 'Tap every word made of two words.', syllables: 'Tap words with two syllables.' };
const focusHunt = (p: Pattern): Item | null => {
  if (!p.focus || p.grade > 2) return null;
  return { k: 'hunt', say: HUNT[p.focus] ?? `Tap every word with ${p.focus.split(' ').join(' or ')}.`, label: p.focus, cards: shuffle([...pick(p.words, 3).map(w => ({ e: w, name: w, yes: true })), ...otherWords(p, 3).map(w => ({ e: w, name: w, yes: false }))]) };
};
const missing = (p: Pattern): Item | null => {
  const foci = (p.focus ?? '').split(' ').filter(f => /^[a-z]{2,4}$/.test(f));
  if (!foci.length) return null;
  const f = one(foci), w = p.words.find(x => x.includes(f)); if (!w) return null;
  const pool = ['ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'ou', 'oi', 'oy', 'ar', 'or', 'er', 'ir', 'ur', 'sh', 'ch', 'th', 'ck', 'ng', 'nk', 'igh', 'oo', 'aw', 'au', 'tch', 'dge', 'kn', 'wr', 'ough', 'augh', 'eigh', 'tion', 'sion', 'ture']
    .filter(x => x !== f && x.length === f.length);
  if (pool.length < 2) return null;
  return mc(`What letters are missing in ${w}?`, f, pick(pool, 2), { read: w.replace(f, '_'.repeat(f.length)), why: p.rule });
};
const ruleQ = (p: Pattern): Item | null => (p.rule ? mc(`Which word follows this rule? ${p.rule}`, one(p.words), otherWords(p, 2)) : null);
const syllables = (p: Pattern): Item | null => {
  if (p.grade < 2) return null;
  const w = clean(one(p.words)); const n = (w.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length || 1;
  return mc(`How many syllables are in ${w}?`, String(n), ['1', '2', '3', '4'].filter(x => x !== String(n)).slice(0, 2), { read: w });
};

function patternWeek(p: Pattern): Week {
  const gens: ((d: Day) => Item | null)[] = [d => hearPick(p, d), () => build(p), () => picMatch(p), () => rhyme(p), () => focusHunt(p), () => missing(p), () => syllables(p), () => ruleQ(p), () => build(p), d => hearPick(p, d)];
  return {
    title: p.title, tags: ['phonics'],
    days: [p.title, `Practice: ${p.title}`, `Read it: ${p.title}`],
    make: d => {
      const items: Item[] = [];
      let i = 0;
      while (items.length < 4 + d * 2 && i < 60) { const it = gens[i % gens.length](d); if (it) items.push(it); i++; }
      if (d >= 2) items.push(readAloud(p));
      return shuffle(items);
    },
  };
}
const letterWeek = (letters: string[], title: string): Week => ({ title, tags: ['phonics'], make: d => letterItems(letters, d) });
const sightWeek = (words: string[], title: string): Week => ({
  title, tags: ['phonics'],
  make: d => shuffle([
    ...pick(words, 2 + d).map(w => mc(`Find the word ${w}.`, w, pick(words.filter(x => x !== w), 2))),
    ...pick(words, d).map(w => ({ k: 'speak', word: w } as Item)),
  ]),
});

const K_WEEKS: Week[] = [
  ...LETTER_WEEKS.map((ls, i) => (ls.length ? letterWeek(ls, `Letters ${ls.map(U).join(', ')}`) : letterWeek(['m', 's', 'a', 't', 'p', 'i', 'n', 'c', 'o', 'd', 'g', 'h', 'e', 'l', 'f', 'b'], 'Letter review'))),
  letterWeek('abcdefghijklmnopqrstuvwxyz'.split(''), 'All 26 letters'),
  ...K_FAMILIES.map(patternWeek),
  sightWeek(SIGHT[0], 'Sight words'),
];
const weeksOf = (list: Pattern[]) => list.map(patternWeek);
export const PHONICS_WEEKS: Partial<Record<Grade, Week[]>> = { 0: K_WEEKS, 1: weeksOf(G1_PATTERNS), 2: weeksOf(G2_PATTERNS), 3: weeksOf(G3_PATTERNS) };
export const phonicsCourse = (g: Grade): Course => yearCourse('phonics', g, 'Phonics', `ph${g}`, PHONICS_WEEKS[g] ?? []);
