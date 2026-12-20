// Spelling, 1st to 5th grade. Each week's list comes from the word bank (the same pattern as
// that week's phonics in grades 1-3), plus a few sight or review words. Children hear a word and
// build it, pick the right spelling out of look-alikes, and fill in the tricky part.
import { Course, Grade, Item, mc, one, pick, shuffle } from '../core/types';
import { Day, Week, yearCourse } from './year';
import { G1_PATTERNS, G2_PATTERNS, G3_PATTERNS, G4_SPELL, G5_SPELL, Pattern, SIGHT } from './words';

const clean = (w: string) => w.replace(/[^A-Za-z'-]/g, '');
/** Believable misspellings: the mistakes children really make. */
export function misspell(w: string): string[] {
  const out = new Set<string>();
  const swaps: [RegExp, string][] = [
    [/ie/, 'ei'], [/ei/, 'ie'], [/ai/, 'ay'], [/ay$/, 'ai'], [/ee/, 'ea'], [/ea/, 'ee'], [/oa/, 'ow'], [/tion$/, 'sion'], [/sion$/, 'tion'],
    [/able$/, 'ible'], [/ible$/, 'able'], [/ck/, 'k'], [/tch/, 'ch'], [/dge/, 'ge'], [/ph/, 'f'], [/ou/, 'ow'], [/oi/, 'oy'], [/er$/, 'ur'],
    [/le$/, 'el'], [/el$/, 'le'], [/ance$/, 'ence'], [/ence$/, 'ance'], [/ant$/, 'ent'], [/ent$/, 'ant'], [/ous$/, 'us'], [/c(?=[ei])/, 's'], [/kn/, 'n'], [/wr/, 'r'],
  ];
  for (const [r, t] of swaps) if (r.test(w)) out.add(w.replace(r, t));
  const dbl = w.match(/([b-df-hj-np-tv-z])\1/); if (dbl) out.add(w.replace(dbl[0], dbl[1]));
  const single = w.match(/[aeiou]([b-df-hj-np-tv-z])(?=(ing|ed|er|y)$)/); if (single) out.add(w.replace(single[0], single[0] + single[1]));
  if (/[^aeiou]e$/.test(w)) out.add(w.slice(0, -1));
  if (/[aeiou]{2}/.test(w)) { const m = w.match(/[aeiou]{2}/)!; out.add(w.replace(m[0], m[0][1] + m[0][0])); }
  if (w.length > 4) { const i = 1 + Math.floor(Math.random() * (w.length - 3)); out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); }
  out.delete(w);
  return [...out].filter(x => x.length > 1);
}
const chunks = (w: string) => (w.length <= 7 ? w.split('') : (w.match(/[^aeiouy]*[aeiouy]+[^aeiouy]?/gi) ?? [w]).concat(w.slice((w.match(/[^aeiouy]*[aeiouy]+[^aeiouy]?/gi) ?? []).join('').length)).filter(Boolean));

function spellWeek(p: Pattern, extras: string[]): Week {
  const list = [...p.words.map(clean), ...extras].filter(w => w && !/\.$/.test(w));
  const spellable = list.filter(w => /^[a-z]+$/.test(w));
  const build = (): Item => {
    const w = one(spellable.length ? spellable : list.map(x => x.toLowerCase().replace(/[^a-z]/g, '')));
    const ans = chunks(w); return { k: 'tiles', say: `Spell ${w}.`, answer: ans, tiles: shuffle([...ans, ...pick('aeioulnrst'.split(''), ans.length > 7 ? 1 : 2)]), joiner: '', hear: w };
  };
  const choose = (): Item => { const w = one(list); const bad = misspell(w); return bad.length >= 2 ? mc(`Which is the right way to spell ${w}?`, w, pick(bad, 3)) : build(); };
  const fill = (): Item => {
    const w = one(list); const bad = misspell(w);
    if (!bad.length) return choose();
    let i = 0; const b = bad[0]; while (i < w.length && w[i] === b[i]) i++;
    const len = Math.max(1, Math.min(3, w.length - i)); const part = w.slice(i, i + len), badPart = b.slice(i, i + len);
    if (!part || part === badPart) return choose();
    return mc(`Fill in the missing letters to spell ${w}.`, part, [badPart, ...pick(['a', 'e', 'i', 'o', 'u', 'er', 'le', 'ea', 'ie'].filter(x => x !== part && x !== badPart), 1)], { read: w.slice(0, i) + '_'.repeat(len) + w.slice(i + len), why: p.rule || undefined });
  };
  const sort = (): Item => ({ k: 'hunt', say: 'Tap every word that is spelled correctly.', label: 'Spelled right', cards: shuffle([...pick(list, 3).map(w => ({ e: w, name: w, yes: true })), ...pick(list, 3).map(w => misspell(w)[0]).filter(Boolean).map(w => ({ e: w, name: w, yes: false }))]) });
  const gens: ((d: Day) => Item)[] = [build, choose, fill, build, sort, choose];
  return { title: p.title, tags: ['spelling'], days: [`Spell: ${p.title}`, `Practice: ${p.title}`, `Test: ${p.title}`], make: d => shuffle(Array.from({ length: 4 + d * 2 }, (_, i) => gens[i % gens.length](d))) };
}
const withSight = (list: Pattern[], sight: string[]) => list.map((p, i) => spellWeek(p, sight.slice((i * 2) % sight.length, (i * 2) % sight.length + 2)));
export const SPELLING_WEEKS: Partial<Record<Grade, Week[]>> = {
  1: withSight(G1_PATTERNS, SIGHT[0]), 2: withSight(G2_PATTERNS, SIGHT[1]), 3: withSight(G3_PATTERNS, []), 4: withSight(G4_SPELL, []), 5: withSight(G5_SPELL, []),
};
export const spellingCourse = (g: Grade): Course => yearCourse('spelling', g, 'Spelling', `sp${g}`, SPELLING_WEEKS[g] ?? []);
