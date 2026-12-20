// Writing, Spelling, Puzzles and Sound Hunt, plus the new Listen & Draw levels.
// Every spoken line is listed in LINES (key -> text) so Jessica's clips can be made from it.
import { PHONICS_LEVELS, Family } from './phonics';
import { PICS, picKey, SAME_SOUND, Pic, hasSound } from './pictures';
import type { StepSpec } from '../draw/recognize';

export const LINES: Record<string, string> = {};
export const line = (key: string, text: string) => { LINES[key] = text; return key; };

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);
const LOWERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/* ---------- letter names (used when she taps a letter tile) ---------- */
for (const c of LOWERS) line('l_' + c, c.toUpperCase() + '.');
export const letterKey = (c: string) => 'l_' + c.toLowerCase();

/* ======================= WRITING ======================= */
export type WriteMode = 'trace' | 'fade' | 'free';
export type WriteItem = { text: string; mode: WriteMode; voice: string };
for (const c of LOWERS) {
  line('w_lower_' + c, `Write a little ${c.toUpperCase()}.`);
  line('w_upper_' + c, `Write a big ${c.toUpperCase()}.`);
}
for (let n = 0; n <= 20; n++) line('w_num_' + n, `Write the number ${n}.`);
line('w_name', 'Write your name. Whitlee!');
line('w_start', 'Start at the green dot.');
line('w_neat', 'Try again. Stay on the dotted lines.');
line('w_again', 'Almost! Try it one more time.');

const WRITE_WORDS = ['cat', 'dog', 'sun', 'pig', 'bed', 'hat', 'cup', 'fish', 'the', 'is', 'my', 'she', 'you', 'love', 'God', 'Mom', 'Dad', 'Jesus', 'see', 'can'];
for (const w of WRITE_WORDS) line('w_word_' + w.toLowerCase(), `Write the word ${w}.`);
const wItem = (text: string, mode: WriteMode): WriteItem => {
  if (text === 'Whitlee') return { text, mode, voice: 'w_name' };
  if (WRITE_WORDS.includes(text)) return { text, mode, voice: 'w_word_' + text.toLowerCase() };
  if (/^[0-9]+$/.test(text)) return { text, mode, voice: 'w_num_' + text };
  const up = text !== text.toLowerCase();
  return { text, mode, voice: 'w_' + (up ? 'upper_' : 'lower_') + text.toLowerCase() };
};
export type WriteLevel = { name: string; make: () => WriteItem[] };
export const WRITE_LEVELS: WriteLevel[] = [
  { name: 'Trace 1 to 5', make: () => ['1', '2', '3', '4', '5'].map(t => wItem(t, 'trace')) },
  { name: 'Trace 6 to 9 and 0', make: () => ['6', '7', '8', '9', '0'].map(t => wItem(t, 'trace')) },
  { name: 'Circle letters c o a d g', make: () => ['c', 'o', 'a', 'd', 'g', 'q'].map(t => wItem(t, 'trace')) },
  { name: 'Tall letters l t i k b h', make: () => ['l', 't', 'i', 'k', 'b', 'h'].map(t => wItem(t, 'trace')) },
  { name: 'Hump letters n m r u p', make: () => ['n', 'm', 'r', 'u', 'p', 'j', 'f'].map(t => wItem(t, 'trace')) },
  { name: 'Slant letters v w x y z', make: () => ['v', 'w', 'x', 'y', 'z', 'e', 's'].map(t => wItem(t, 'trace')) },
  { name: 'Numbers by myself', make: () => pick(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], 6).map(t => wItem(t, 'free')) },
  { name: 'Big letters', make: () => pick(LOWERS.map(c => c.toUpperCase()), 6).map(t => wItem(t, 'trace')) },
  { name: 'Little letters by myself', make: () => [...pick(LOWERS, 5).map(t => wItem(t, 'fade')), ...pick(LOWERS, 3).map(t => wItem(t, 'free'))] },
  { name: 'Writing princess', make: () => [
    ...pick(['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], 2).map(t => wItem(t, 'free')),
    ...pick(LOWERS.map(c => c.toUpperCase()), 2).map(t => wItem(t, 'free')),
    ...pick(LOWERS, 2).map(t => wItem(t, 'free')),
    wItem('Whitlee', 'fade'),
  ] },
  // second half: big letters by shape, numbers to 20, then real words
  { name: 'Big L E F H T I', make: () => ['L', 'E', 'F', 'H', 'T', 'I'].map(t => wItem(t, 'trace')) },
  { name: 'Big P B R D K', make: () => ['P', 'B', 'R', 'D', 'K'].map(t => wItem(t, 'trace')) },
  { name: 'Big C O G Q S', make: () => ['C', 'O', 'G', 'Q', 'S'].map(t => wItem(t, 'trace')) },
  { name: 'Big A M N V W', make: () => ['A', 'M', 'N', 'V', 'W', 'X', 'Y', 'Z'].map(t => wItem(t, 'trace')) },
  { name: 'Big J U and review', make: () => [wItem('J', 'trace'), wItem('U', 'trace'), ...pick('ABCDEFGHIKLMNOPRST'.split(''), 4).map(t => wItem(t, 'fade'))] },
  { name: 'Numbers 11 to 20', make: () => ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'].map(t => wItem(t, 'trace')).slice(0, 7) },
  { name: 'Words: cat dog sun', make: () => ['cat', 'dog', 'sun', 'pig', 'bed', 'hat'].map(t => wItem(t, 'trace')) },
  { name: 'Heart words: the is my', make: () => ['the', 'is', 'my', 'she', 'you', 'see', 'can'].map(t => wItem(t, 'fade')) },
  { name: 'God, Jesus, Mom, Dad', make: () => [wItem('God', 'trace'), wItem('Jesus', 'trace'), wItem('love', 'fade'), wItem('Mom', 'fade'), wItem('Dad', 'fade'), wItem('Whitlee', 'free')] },
  { name: 'Writing queen', make: () => [
    ...pick(['cat', 'dog', 'sun', 'cup', 'fish', 'hat'], 3).map(t => wItem(t, 'free')),
    ...pick(['the', 'is', 'my', 'love', 'you'], 2).map(t => wItem(t, 'free')),
    ...pick(['12', '15', '17', '19', '20'], 2).map(t => wItem(t, 'free')),
    wItem('Whitlee', 'free'),
  ] },
];

/* ======================= SPELLING ======================= */
export type SpellItem = { word: string; voice: string; tiles: string[] };
const CVC: Record<string, string[]> = {
  a: ['cat', 'hat', 'map', 'pan', 'bag', 'van', 'bat', 'cap'],
  i: ['pig', 'big', 'sit', 'pin', 'six', 'lip', 'dig', 'hit'],
  o: ['dog', 'hot', 'pot', 'mop', 'box', 'fox', 'log', 'top'],
  e: ['bed', 'red', 'hen', 'pen', 'ten', 'net', 'web', 'leg'],
  u: ['bug', 'sun', 'cup', 'rug', 'pup', 'bus', 'mud', 'run'],
};
for (const w of Object.values(CVC).flat()) line('cw_' + w, w + '.');
line('s_spell', 'Spell the word');
line('s_tap', 'Tap the letters to spell it.');
line('s_oops', 'Oops! Listen to the word again.');
const wordVoice = (w: string) => {
  if (Object.values(CVC).flat().includes(w)) return 'cw_' + w;
  if (['and', 'can', 'see', 'go', 'we', 'look', 'like', 'play'].includes(w)) return 'hw_' + w;
  if (['is', 'the', 'my', 'she', 'to', 'you', 'was', 'said', 'here', 'are', 'love', 'come', 'this', 'for', 'her', 'of', 'put', 'what', 'new', 'says', 'there', 'little', 'pretty'].includes(w)) return 'hw_' + w;
  return 'pw_' + w;
};
const sItem = (w: string, extras: number): SpellItem => {
  const letters = w.split('');
  const pool = LOWERS.filter(c => !letters.includes(c));
  return { word: w, voice: wordVoice(w), tiles: shuffle([...letters, ...pick(pool, extras)]) };
};
const SP = {
  blends: ['frog', 'crab', 'flag', 'drum', 'stop', 'swim', 'snap', 'clap', 'plum', 'grin', 'sled', 'spin'],
  ck: ['duck', 'sock', 'back', 'kick', 'neck', 'rock', 'pack', 'luck'],
  digraph: ['ship', 'shop', 'shed', 'chin', 'chip', 'chop', 'thin', 'moth', 'dish', 'bath'],
  ngnk: ['king', 'ring', 'sing', 'wing', 'pink', 'sink', 'bank', 'junk', 'wink'],
  silentA: ['cake', 'game', 'gate', 'bike', 'kite', 'time', 'ride', 'lake', 'hide'],
  silentO: ['bone', 'rope', 'nose', 'cute', 'tune', 'hole', 'cone', 'hope'],
  team: ['rain', 'tail', 'mail', 'day', 'play', 'bee', 'tree', 'seat', 'see'],
  boss: ['boat', 'goat', 'coat', 'car', 'star', 'jar', 'corn', 'horn', 'park'],
};
for (const w of Object.values(SP).flat()) line('pw_' + w, w + '.');
export type SpellLevel = { name: string; make: () => SpellItem[] };
const allCVC = Object.values(CVC).flat();
export const SPELL_LEVELS: SpellLevel[] = [
  { name: 'Short a: cat hat map', make: () => pick(CVC.a, 6).map(w => sItem(w, 0)) },
  { name: 'Short i: pig big sit', make: () => pick(CVC.i, 6).map(w => sItem(w, 1)) },
  { name: 'Short o: dog hot mop', make: () => pick(CVC.o, 6).map(w => sItem(w, 2)) },
  { name: 'Short e and u', make: () => [...pick(CVC.e, 3), ...pick(CVC.u, 3)].map(w => sItem(w, 2)) },
  { name: 'All the short words', make: () => pick(allCVC, 7).map(w => sItem(w, 3)) },
  { name: 'hand, bend, jump', make: () => pick(['hand', 'sand', 'band', 'bend', 'send', 'jump', 'bump', 'pump', 'lamp', 'camp'], 6).map(w => sItem(w, 2)) },
  { name: 'Heart words', make: () => pick(['is', 'the', 'my', 'she', 'to', 'you', 'was', 'her', 'for', 'of'], 6).map(w => sItem(w, 2)) },
  { name: 'fast, nest, list', make: () => pick(['fast', 'last', 'nest', 'best', 'vest', 'list', 'fist', 'dust', 'must', 'desk', 'milk'], 6).map(w => sItem(w, 3)) },
  { name: 'fish, much, bath', make: () => pick(['fish', 'dish', 'wish', 'cash', 'dash', 'much', 'such', 'bath', 'math', 'path', 'with'], 6).map(w => sItem(w, 3)) },
  { name: 'Spelling princess', make: () => pick([...allCVC, 'hand', 'jump', 'nest', 'fish', 'king', 'pink', 'bank', 'the', 'you', 'said', 'milk', 'tent'], 8).map(w => sItem(w, 4)) },
  // second half of K5: blends, digraphs, silent e, vowel teams, bossy r
  { name: 'Blends: frog, drum, stop', make: () => pick(SP.blends, 7).map(w => sItem(w, 2)) },
  { name: 'ck: duck, sock, back', make: () => pick(SP.ck, 6).map(w => sItem(w, 3)) },
  { name: 'sh ch th: ship, chin', make: () => pick(SP.digraph, 7).map(w => sItem(w, 3)) },
  { name: 'ng nk: king, pink', make: () => pick(SP.ngnk, 6).map(w => sItem(w, 3)) },
  { name: 'Heart words: and, see', make: () => pick(['and', 'can', 'see', 'go', 'we', 'look', 'like', 'play'], 6).map(w => sItem(w, 3)) },
  { name: 'Silent e: cake, bike', make: () => pick(SP.silentA, 6).map(w => sItem(w, 3)) },
  { name: 'Silent e: bone, cute', make: () => pick(SP.silentO, 6).map(w => sItem(w, 3)) },
  { name: 'ai ay ee: rain, day, bee', make: () => pick(SP.team, 7).map(w => sItem(w, 3)) },
  { name: 'oa ar or: boat, car, corn', make: () => pick(SP.boss, 7).map(w => sItem(w, 3)) },
  { name: 'Spelling queen', make: () => pick(Object.values(SP).flat(), 8).map(w => sItem(w, 4)) },
];

/* ======================= PUZZLES ======================= */
line('pz_next', 'What comes next?');
line('pz_missing', 'Which one is missing?');
line('pz_count2', 'We are counting by twos. What comes next?');
line('pz_count5', 'We are counting by fives. What comes next?');
line('pz_count10', 'We are counting by tens. What comes next?');
line('pz_count1', 'What number comes next?');
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
for (let i = 0; i < 10; i++) line('o_tap_' + (i + 1), `Tap the ${ORD[i]} one in line.`);
for (let i = 1; i < 10; i++) line('o_before_' + (i + 1), `Who is right before the ${ORD[i]} one?`);
for (let i = 0; i < 9; i++) line('o_after_' + (i + 1), `Who is right after the ${ORD[i]} one?`);
line('o_last', 'Who is last in line?');
line('o_front', 'The front of the line is by the castle.');
for (let i = 0; i < 10; i++) line('o_was_' + (i + 1), `That one is ${ORD[i]}.`);

const COLORS = ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'];
const THINGS = ['🍎', '🍌', '⭐', '🌸', '🐟', '🦋', '🍓', '🌙', '❤️', '🐞', '🎈', '🧁'];
const ANIMALS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐸', '🐷', '🐯', '🦁', '🐮', '🐨', '🐵', '🐧', '🐥'];
export type PuzzleItem =
  | { type: 'pattern'; seq: string[]; blank: number; choices: string[]; answer: string; voice: string }
  | { type: 'order'; row: string[]; answer: number; voice: string };
function pattern(core: string, pool: string[], blankAt: 'end' | 'middle'): PuzzleItem {
  const letters = [...new Set(core.split(''))];
  const toks = pick(pool, letters.length);
  const map: Record<string, string> = {}; letters.forEach((l, i) => (map[l] = toks[i]));
  const reps = Math.max(2, Math.ceil(7 / core.length));
  const full = Array.from({ length: core.length * reps }, (_, i) => map[core[i % core.length]]).slice(0, Math.max(6, Math.min(9, core.length * reps)));
  const blank = blankAt === 'end' ? full.length - 1 : core.length + Math.floor(Math.random() * core.length);
  const extra = pool.filter(t => !toks.includes(t))[0];
  return { type: 'pattern', seq: full, blank, answer: full[blank], choices: shuffle([...toks, extra]).slice(0, Math.max(3, toks.length + 1)), voice: blankAt === 'end' ? 'pz_next' : 'pz_missing' };
}
/** The answer plus two wrong numbers that are close, not already in the row, never repeated. */
function numChoices(ans: number, step: number, seq: number[]): string[] {
  const near = [ans + 1, ans - 1, ans + step, ans - step, ans + 2, ans - 2, ans + 3, ans - 3, ans + 10, ans + step + 1, ans + 5];
  const ok = [...new Set(shuffle(near.slice(0, 6)).concat(near.slice(6)))].filter(x => x > 0 && x !== ans && !seq.includes(x));
  return shuffle([ans, ...ok.slice(0, 2)]).map(String);
}
function numbers(step: number): PuzzleItem {
  const startMax = step === 1 ? 14 : step === 2 ? 6 : step === 5 ? 3 : 2;
  const start = (step === 1 ? 1 + Math.floor(Math.random() * startMax) : step * (1 + Math.floor(Math.random() * startMax)));
  const seq = Array.from({ length: 5 }, (_, i) => String(start + i * step));
  const answer = seq[4];
  return { type: 'pattern', seq, blank: 4, answer, choices: numChoices(Number(answer), step, seq.map(Number)), voice: 'pz_count' + step };
}
function order(n: number, kinds: ('tap' | 'before' | 'after' | 'last')[], maxOrd: number): PuzzleItem {
  const row = pick(ANIMALS, n);
  const k = kinds[Math.floor(Math.random() * kinds.length)];
  if (k === 'last') return { type: 'order', row, answer: n - 1, voice: 'o_last' };
  if (k === 'before') { const t = 1 + Math.floor(Math.random() * (maxOrd - 1)); return { type: 'order', row, answer: t - 1, voice: 'o_before_' + (t + 1) }; }
  if (k === 'after') { const t = Math.floor(Math.random() * (Math.min(maxOrd, n) - 1)); return { type: 'order', row, answer: t + 1, voice: 'o_after_' + (t + 1) }; }
  const t = Math.floor(Math.random() * maxOrd); return { type: 'order', row, answer: t, voice: 'o_tap_' + (t + 1) };
}
line('pz_back', 'We are counting backward. What comes next?');
line('pz_gap', 'Which number is missing?');
/** Number rows for the second half: bigger numbers, counting back, a gap in the middle. */
function numbers2(step: number, top: number, opts: { back?: boolean; gap?: boolean } = {}): PuzzleItem {
  const len = 5;
  const span = step * (len - 1);
  const lo = step === 1 ? 1 : step;
  const startHi = Math.max(lo, top - span);
  let first = lo + step * Math.floor(Math.random() * (Math.floor((startHi - lo) / step) + 1));
  let seq = Array.from({ length: len }, (_, i) => first + i * step);
  if (opts.back) seq = seq.reverse();
  const blank = opts.gap ? 1 + Math.floor(Math.random() * 3) : len - 1;
  const ans = seq[blank];
  return { type: 'pattern', seq: seq.map(String), blank, answer: String(ans), choices: numChoices(ans, step, seq), voice: opts.gap ? 'pz_gap' : opts.back ? 'pz_back' : 'pz_count' + step };
}
const many = (n: number, f: () => PuzzleItem) => Array.from({ length: n }, f);
export type PuzzleLevel = { name: string; make: () => PuzzleItem[] };
export const PUZZLE_LEVELS: PuzzleLevel[] = [
  { name: 'Color patterns', make: () => many(6, () => pattern('AB', COLORS, 'end')) },
  { name: 'Picture patterns', make: () => many(6, () => pattern('AB', THINGS, 'end')) },
  { name: 'First, second, third', make: () => many(6, () => order(5, ['tap'], 3)) },
  { name: 'AAB and ABB', make: () => many(6, () => pattern(Math.random() < 0.5 ? 'AAB' : 'ABB', THINGS, 'end')) },
  { name: 'Up to fifth', make: () => many(7, () => order(6, ['tap', 'tap', 'last'], 5)) },
  { name: 'ABC patterns', make: () => [...many(4, () => pattern('ABC', THINGS, 'end')), ...many(3, () => pattern('AB', COLORS, 'middle'))] },
  { name: 'Before and after', make: () => many(7, () => order(6, ['before', 'after'], 5)) },
  { name: 'Number patterns', make: () => [numbers(1), numbers(1), numbers(2), numbers(10), numbers(2), pattern('AABB', THINGS, 'end'), numbers(5)] },
  { name: 'Up to tenth', make: () => many(7, () => order(10, ['tap', 'tap', 'before', 'after'], 10)) },
  { name: 'Puzzle princess', make: () => shuffle([pattern('ABC', THINGS, 'middle'), pattern('AABB', COLORS, 'middle'), numbers(2), numbers(10), numbers(5), order(10, ['before'], 10), order(10, ['after'], 9), order(8, ['tap', 'last'], 8)]) },
  // second half: longer patterns, numbers to 100, counting back
  { name: 'ABCD patterns', make: () => [...many(4, () => pattern('ABCD', THINGS, 'end')), ...many(3, () => pattern('AABC', COLORS, 'end'))] },
  { name: 'Missing number to 20', make: () => many(7, () => numbers2(1, 20, { gap: true })) },
  { name: 'Count back from 10', make: () => many(7, () => numbers2(1, 10, { back: true })) },
  { name: 'Count back from 20', make: () => many(7, () => numbers2(1, 20, { back: Math.random() < 0.7, gap: Math.random() < 0.3 })) },
  { name: 'Count by 2s to 20', make: () => many(7, () => numbers2(2, 20, { gap: Math.random() < 0.4 })) },
  { name: 'Count by 5s to 50', make: () => many(7, () => numbers2(5, 50, { gap: Math.random() < 0.4 })) },
  { name: 'Count by 10s to 100', make: () => many(7, () => numbers2(10, 100, { gap: Math.random() < 0.4 })) },
  { name: 'Tricky patterns', make: () => shuffle([pattern('ABBC', THINGS, 'middle'), pattern('ABAC', COLORS, 'end'), pattern('AABBC', THINGS, 'end'), pattern('ABCD', COLORS, 'middle'), pattern('ABCC', THINGS, 'middle'), pattern('AAB', COLORS, 'middle'), pattern('ABBA', THINGS, 'end')]) },
  { name: 'Line up to tenth', make: () => many(8, () => order(10, ['tap', 'before', 'after', 'last'], 10)) },
  { name: 'Puzzle queen', make: () => shuffle([numbers2(1, 100, { gap: true }), numbers2(1, 20, { back: true }), numbers2(2, 20, { gap: true }), numbers2(5, 50), numbers2(10, 100, { gap: true }), pattern('ABCD', THINGS, 'middle'), pattern('AABC', COLORS, 'middle'), order(10, ['before'], 10), order(10, ['after'], 9)]) },
];

/* ======================= SOUND HUNT ======================= */
for (const p of PICS) line(picKey(p.name), p.name + '.');
const HUNT_LETTERS = ['m', 's', 't', 'p', 'b', 'd', 'f', 'h', 'l', 'g', 'n', 'r', 'c', 'k', 'w', 'j', 'v', 'a', 'e', 'o'];
for (const c of HUNT_LETTERS) line('hu_' + c, `Find all the pictures that start with ${c.toUpperCase()}.`);
line('he_find', 'Find all the words that end with');
line('hu_not', 'Not that one. Listen.');
line('hu_all', 'You found them all!');
export type HuntItem =
  | { type: 'pics'; letter: string; cards: Pic[]; voice: string }
  | { type: 'words'; fam: Family; cards: string[]; voice: string };
const SND_SAY: Record<string, string> = {
  sh: 'S H, like in shop', ch: 'C H, like in chin', th: 'T H, like in thin',
  tr: 'T R, like in trip', st: 'S T, like in step', sn: 'S N, like in snack', fr: 'F R, like in from', fl: 'F L, like in flip',
  br: 'B R, like in brick', gr: 'G R, like in grin', gl: 'G L, like in glad', cr: 'C R, like in crib', cl: 'C L, like in clap', pl: 'P L, like in plum',
};
for (const [k, v] of Object.entries(SND_SAY)) line('hu_' + k, `Find all the pictures that start with ${v}.`);
function picHunt(letter: string): HuntItem {
  const yes = pick(PICS.filter(p => hasSound(p, letter)), 3);
  // a wrong card never shares the first letter, so "tiger" is never a wrong answer for TR
  const first = letter[0];
  const no = pick(PICS.filter(p => !hasSound(p, letter) && p.s !== SAME_SOUND[letter] && (letter.length === 1 || (p.s[0] !== first && !(SAME_SOUND[first] && p.s[0] === SAME_SOUND[first])))), 9 - yes.length);
  return { type: 'pics', letter, cards: shuffle([...yes, ...no]), voice: 'hu_' + letter };
}
const FAMS: Family[] = PHONICS_LEVELS.flatMap(l => l.families);
const fam = (r: string) => FAMS.find(f => f.rime === r)!;
function wordHunt(rime: string): HuntItem {
  const f = fam(rime);
  const yes = pick(f.words.filter(w => w !== 'Beth'), Math.min(3, f.words.length));
  const others = FAMS.filter(o => o.rime !== rime && o.rime.slice(-2) !== rime.slice(-2)).flatMap(o => o.words.filter(w => w !== 'Beth'));
  return { type: 'words', fam: f, cards: shuffle([...yes, ...pick(others, 6 - yes.length)]), voice: 'he_find' };
}
const cycle = (letters: string[], n: number) => Array.from({ length: n }, (_, i) => picHunt(letters[i % letters.length]));
export type HuntLevel = { name: string; make: () => HuntItem[] };
export const HUNT_LEVELS: HuntLevel[] = [
  { name: 'M and S', make: () => cycle(['m', 's'], 6) },
  { name: 'T and P', make: () => cycle(['t', 'p'], 6) },
  { name: 'B and D', make: () => cycle(['b', 'd'], 6) },
  { name: 'F, H and L', make: () => cycle(['f', 'h', 'l'], 6) },
  { name: 'G, N and R', make: () => cycle(['g', 'n', 'r'], 6) },
  { name: 'C, K, W and J', make: () => cycle(shuffle(['c', 'k', 'w', 'j', 'v']), 6) },
  { name: 'A, E and O', make: () => cycle(['a', 'e', 'o'], 6) },
  { name: 'Endings: -and -ump -ink', make: () => ['and', 'ump', 'ink', 'end', 'amp', 'unk'].map(wordHunt) },
  { name: 'Endings: -est -ish -ing', make: () => ['est', 'ish', 'ing', 'ast', 'ash', 'ank'].map(wordHunt) },
  { name: 'Sound hunt princess', make: () => shuffle([...pick(HUNT_LETTERS, 4).map(picHunt), ...pick(['and', 'ump', 'ink', 'est', 'ing', 'ish', 'ent', 'unk'], 3).map(wordHunt)]) },
  // second half: two-letter sounds, blends, long-vowel and bossy-r endings
  { name: 'SH: ship, shoe', make: () => cycle(['sh'], 5) },
  { name: 'CH and TH', make: () => cycle(['ch', 'th', 'ch', 'th', 'sh', 'ch'], 6) },
  { name: 'TR, ST, SN', make: () => cycle(shuffle(['tr', 'st', 'sn']), 6) },
  { name: 'FL, FR, BR, GR', make: () => cycle(shuffle(['fl', 'fr', 'br', 'gr']), 6) },
  { name: 'Endings: -ake -ike -ine', make: () => ['ake', 'ike', 'ine', 'ate', 'ide', 'ope'].map(wordHunt) },
  { name: 'Endings: -ain -ay -ee', make: () => ['ain', 'ay', 'ee', 'eat', 'oat', 'ight'].map(wordHunt) },
  { name: 'Endings: -ar -orn -oon', make: () => ['ar', 'orn', 'oon', 'ook', 'all', 'irt'].map(wordHunt) },
  { name: 'CR, CL, GL, PL', make: () => cycle(shuffle(['cr', 'cl', 'gl', 'pl', 'tr', 'sn']), 6) },
  { name: 'Every letter', make: () => cycle(pick([...HUNT_LETTERS, 'sh', 'ch'], 8), 8) },
  { name: 'Sound hunt queen', make: () => shuffle([...pick(['sh', 'ch', 'th', 'tr', 'st', 'fl', 'cr'], 4).map(picHunt), ...pick(['ake', 'ine', 'ain', 'oat', 'ar', 'oon', 'ight', 'orn'], 3).map(wordHunt)]) },
];

/* ======================= LISTEN & DRAW (new levels) ======================= */
export const INK_NAMES = ['pink', 'purple', 'green', 'blue', 'orange', 'yellow'];
export type DrawStep = StepSpec & { voice: string; label: string };
export type Mission = { steps: DrawStep[]; memory?: boolean };
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export const st = (label: string, spec: StepSpec, say?: string): DrawStep => ({ ...spec, label, voice: line('d2_' + slug(label), say ?? label + '.') });
export const ink = (n: string) => INK_NAMES.indexOf(n);
line('d2_listen_all', 'Listen to all the steps first. Then draw them.');
line('d2_wrong_color', 'Check your crayon color!');
line('d2_wrong_place', 'Look where it goes on the page.');
line('d2_wrong_size', 'Look at the size.');
line('d2_wrong_count', 'Count how many you drew.');
const m = (...steps: DrawStep[]): Mission => ({ steps });
const mem = (...steps: DrawStep[]): Mission => ({ steps, memory: true });

export type NewDrawLevel = { name: string; missions: Mission[] };
export const DRAW_LEVELS2: NewDrawLevel[] = [
  { name: 'Big and small', missions: [
    m(st('Draw a big circle', { kind: 'circle', size: 'big' })),
    m(st('Draw a small square', { kind: 'square', size: 'small' })),
    m(st('Draw a big triangle', { kind: 'triangle', size: 'big' }), st('Draw a small circle inside the triangle', { kind: 'circle', size: 'small', rel: 'inside', ref: 0 })),
  ] },
  { name: 'Crayon colors', missions: [
    m(st('Draw a blue circle', { kind: 'circle', color: ink('blue') })),
    m(st('Draw a green square', { kind: 'square', color: ink('green') })),
    m(st('Draw an orange triangle', { kind: 'triangle', color: ink('orange') }), st('Draw a purple line through the triangle', { kind: 'line', color: ink('purple'), rel: 'through', ref: 0 })),
  ] },
  { name: 'Left and right', missions: [
    m(st('Draw a circle on the left side', { kind: 'circle', where: 'left' })),
    m(st('Draw a square on the right side', { kind: 'square', where: 'right' })),
    m(st('Draw a triangle at the top', { kind: 'triangle', where: 'top' }), st('Draw a line at the bottom', { kind: 'line', where: 'bottom' })),
  ] },
  { name: 'Count them', missions: [
    m(st('Draw 2 circles', { kind: 'circle', count: 2 })),
    m(st('Draw 3 lines', { kind: 'line', count: 3 })),
    m(st('Draw 2 triangles', { kind: 'triangle', count: 2 })),
  ] },
  { name: 'Next to', missions: [
    m(st('Draw a square', { kind: 'square' }), st('Draw a circle to the right of the square', { kind: 'circle', rel: 'rightOf', ref: 0 })),
    m(st('Draw a triangle', { kind: 'triangle' }), st('Draw a square to the left of the triangle', { kind: 'square', rel: 'leftOf', ref: 0 })),
    m(st('Draw a circle', { kind: 'circle' }), st('Draw a triangle above the circle', { kind: 'triangle', rel: 'above', ref: 0 })),
  ] },
  { name: 'Letters too', missions: [
    m(st('Write a little a', { kind: 'letter', ch: 'a' }, 'Write a little A.'), st('Draw a circle around the letter', { kind: 'circle', rel: 'around', ref: 0 })),
    m(st('Write a big B', { kind: 'letter', ch: 'B' }, 'Write a big B.'), st('Draw a line under the letter', { kind: 'line', rel: 'under', ref: 0 })),
    m(st('Write a little t', { kind: 'letter', ch: 't' }, 'Write a little T.'), st('Draw a box around the letter', { kind: 'square', rel: 'around', ref: 0 })),
  ] },
  { name: 'Colors and places', missions: [
    m(st('Draw 3 pink circles', { kind: 'circle', count: 3, color: ink('pink') })),
    m(st('Draw a blue square on the left side', { kind: 'square', color: ink('blue'), where: 'left' }), st('Draw a yellow circle on the right side', { kind: 'circle', color: ink('yellow'), where: 'right' })),
    m(st('Draw a big green triangle', { kind: 'triangle', size: 'big', color: ink('green') }), st('Draw a small orange square inside it', { kind: 'square', size: 'small', color: ink('orange'), rel: 'inside', ref: 0 })),
  ] },
  { name: 'Listen first', missions: [
    mem(st('First, draw a circle', { kind: 'circle' }), st('Then draw a line through the circle', { kind: 'line', rel: 'through', ref: 0 })),
    mem(st('First, draw a square', { kind: 'square' }), st('Then draw a triangle inside the square', { kind: 'triangle', rel: 'inside', ref: 0 })),
    mem(st('First, write the number 5', { kind: 'digit', digit: 5 }), st('Then draw a line under the 5', { kind: 'line', rel: 'under', ref: 0 })),
  ] },
  { name: 'Remember three', missions: [
    mem(st('First, draw a purple triangle', { kind: 'triangle', color: ink('purple') }), st('Next, draw a circle around it', { kind: 'circle', rel: 'around', ref: 0 }), st('Last, write the number 3 to the right of it', { kind: 'digit', digit: 3, rel: 'rightOf', ref: 1 })),
    mem(st('First, draw a blue circle on the left side', { kind: 'circle', color: ink('blue'), where: 'left' }), st('Next, draw a pink square on the right side', { kind: 'square', color: ink('pink'), where: 'right' }), st('Last, draw a line under the square', { kind: 'line', rel: 'under', ref: 1 })),
    mem(st('First, draw 2 small circles', { kind: 'circle', count: 2, size: 'small' }), st('Next, draw a big square', { kind: 'square', size: 'big' }), st('Last, write the number 2 inside the square', { kind: 'digit', digit: 2, rel: 'inside', ref: 1 })),
  ] },
  { name: 'Super listener', missions: [
    m(st('Draw a triangle', { kind: 'triangle' }), st('Draw a line through the triangle', { kind: 'line', rel: 'through', ref: 0 }), st('Draw a circle around the triangle', { kind: 'circle', rel: 'around', ref: 0 }), st('Write the number 3', { kind: 'digit', digit: 3 }), st('Draw a box around the number 3', { kind: 'square', rel: 'around', ref: 3 })),
    mem(st('First, write a little b', { kind: 'letter', ch: 'b' }, 'First, write a little B.'), st('Next, draw a box around the b', { kind: 'square', rel: 'around', ref: 0 }, 'Next, draw a box around the B.'), st('Last, draw a green line under the box', { kind: 'line', color: ink('green'), rel: 'under', ref: 1 })),
    mem(st('First, draw a big circle', { kind: 'circle', size: 'big' }), st('Next, draw a small yellow triangle inside it', { kind: 'triangle', size: 'small', color: ink('yellow'), rel: 'inside', ref: 0 }), st('Last, write the number 7 to the right of the circle', { kind: 'digit', digit: 7, rel: 'rightOf', ref: 0 })),
  ] },
];

// second half: more steps, more colors, numbers and letters together, longer memory
DRAW_LEVELS2.push(
  { name: 'Shapes in a row', missions: [
    m(st('Draw a circle', { kind: 'circle' }), st('Draw a square to the right of the circle', { kind: 'square', rel: 'rightOf', ref: 0 }), st('Draw a triangle to the right of the square', { kind: 'triangle', rel: 'rightOf', ref: 1 })),
    m(st('Draw a triangle on the left side', { kind: 'triangle', where: 'left' }), st('Draw a circle on the right side', { kind: 'circle', where: 'right' }), st('Draw a line under the circle', { kind: 'line', rel: 'under', ref: 1 })),
    m(st('Draw a square at the top', { kind: 'square', where: 'top' }), st('Draw a circle at the bottom', { kind: 'circle', where: 'bottom' })),
  ] },
  { name: 'Count and color', missions: [
    m(st('Draw 4 blue circles', { kind: 'circle', count: 4, color: ink('blue') })),
    m(st('Draw 3 green lines', { kind: 'line', count: 3, color: ink('green') }), st('Draw 2 pink squares', { kind: 'square', count: 2, color: ink('pink') })),
    m(st('Draw 5 small circles', { kind: 'circle', count: 5, size: 'small' })),
  ] },
  { name: 'Numbers and shapes', missions: [
    m(st('Write the number 4', { kind: 'digit', digit: 4 }), st('Draw a circle around the 4', { kind: 'circle', rel: 'around', ref: 0 })),
    m(st('Draw a big square', { kind: 'square', size: 'big' }), st('Write the number 6 inside the square', { kind: 'digit', digit: 6, rel: 'inside', ref: 0 })),
    m(st('Write the number 8', { kind: 'digit', digit: 8 }), st('Write the number 9 to the right of the 8', { kind: 'digit', digit: 9, rel: 'rightOf', ref: 0 })),
  ] },
  { name: 'Letters and shapes', missions: [
    m(st('Write a big M', { kind: 'letter', ch: 'M' }, 'Write a big M.'), st('Draw a triangle above the M', { kind: 'triangle', rel: 'above', ref: 0 })),
    m(st('Write a little s', { kind: 'letter', ch: 's' }, 'Write a little S.'), st('Draw a blue circle around the s', { kind: 'circle', color: ink('blue'), rel: 'around', ref: 0 }, 'Draw a blue circle around the S.')),
    m(st('Write a big W', { kind: 'letter', ch: 'W' }, 'Write a big W.'), st('Draw a line under the W', { kind: 'line', rel: 'under', ref: 0 }), st('Write a little w to the right of it', { kind: 'letter', ch: 'w', rel: 'rightOf', ref: 0 }, 'Write a little W to the right of it.')),
  ] },
  { name: 'Remember two', missions: [
    mem(st('First, draw 2 orange triangles', { kind: 'triangle', count: 2, color: ink('orange') }), st('Then draw a line under them', { kind: 'line', rel: 'under', ref: 0 })),
    mem(st('First, draw a pink circle on the right side', { kind: 'circle', color: ink('pink'), where: 'right' }), st('Then draw a green square on the left side', { kind: 'square', color: ink('green'), where: 'left' })),
    mem(st('First, write a little m', { kind: 'letter', ch: 'm' }, 'First, write a little M.'), st('Then draw a box around it', { kind: 'square', rel: 'around', ref: 0 })),
  ] },
  { name: 'Four steps', missions: [
    m(st('Draw a big circle', { kind: 'circle', size: 'big' }), st('Draw a small square inside it', { kind: 'square', size: 'small', rel: 'inside', ref: 0 }), st('Draw a line under the circle', { kind: 'line', rel: 'under', ref: 0 }), st('Write the number 1 to the right of the circle', { kind: 'digit', digit: 1, rel: 'rightOf', ref: 0 })),
    m(st('Draw a purple square on the left side', { kind: 'square', color: ink('purple'), where: 'left' }), st('Draw a yellow triangle on the right side', { kind: 'triangle', color: ink('yellow'), where: 'right' }), st('Draw a circle around the triangle', { kind: 'circle', rel: 'around', ref: 1 }), st('Draw a line under the square', { kind: 'line', rel: 'under', ref: 0 })),
  ] },
  { name: 'Remember three again', missions: [
    mem(st('First, draw a small blue triangle', { kind: 'triangle', size: 'small', color: ink('blue') }), st('Next, draw a big circle around it', { kind: 'circle', size: 'big', rel: 'around', ref: 0 }), st('Last, draw a line under the circle', { kind: 'line', rel: 'under', ref: 1 })),
    mem(st('First, write the number 2', { kind: 'digit', digit: 2 }), st('Next, write the number 4 to the right of it', { kind: 'digit', digit: 4, rel: 'rightOf', ref: 0 }), st('Last, write the number 6 to the right of the 4', { kind: 'digit', digit: 6, rel: 'rightOf', ref: 1 })),
    mem(st('First, draw 3 pink circles', { kind: 'circle', count: 3, color: ink('pink') }), st('Next, draw a green square on the left side', { kind: 'square', color: ink('green'), where: 'left' }), st('Last, draw a triangle above the square', { kind: 'triangle', rel: 'above', ref: 1 })),
  ] },
  { name: 'Above and below', missions: [
    m(st('Draw a square', { kind: 'square' }), st('Draw a circle above the square', { kind: 'circle', rel: 'above', ref: 0 }), st('Draw a line under the square', { kind: 'line', rel: 'under', ref: 0 })),
    m(st('Write a big A', { kind: 'letter', ch: 'A' }, 'Write a big A.'), st('Draw a circle above the A', { kind: 'circle', rel: 'above', ref: 0 }), st('Draw a square to the left of the A', { kind: 'square', rel: 'leftOf', ref: 0 })),
    m(st('Draw an orange circle', { kind: 'circle', color: ink('orange') }), st('Draw a purple triangle above it', { kind: 'triangle', color: ink('purple'), rel: 'above', ref: 0 })),
  ] },
  { name: 'Remember four', missions: [
    mem(st('First, draw a big square', { kind: 'square', size: 'big' }), st('Next, draw a triangle inside it', { kind: 'triangle', rel: 'inside', ref: 0 }), st('Then draw a circle to the right of the square', { kind: 'circle', rel: 'rightOf', ref: 0 }), st('Last, draw a line under the circle', { kind: 'line', rel: 'under', ref: 2 })),
    mem(st('First, write a big W', { kind: 'letter', ch: 'W' }, 'First, write a big W.'), st('Next, draw a box around it', { kind: 'square', rel: 'around', ref: 0 }), st('Then write the number 3 to the right of the box', { kind: 'digit', digit: 3, rel: 'rightOf', ref: 1 }), st('Last, draw a line under the 3', { kind: 'line', rel: 'under', ref: 2 })),
  ] },
  { name: 'Listening champ', missions: [
    m(st('Draw 3 small yellow circles at the top', { kind: 'circle', count: 3, size: 'small', color: ink('yellow'), where: 'top' }), st('Draw a big blue square at the bottom', { kind: 'square', size: 'big', color: ink('blue'), where: 'bottom' }), st('Write the number 5 inside the square', { kind: 'digit', digit: 5, rel: 'inside', ref: 1 }), st('Draw a line under the square', { kind: 'line', rel: 'under', ref: 1 }), st('Draw a pink triangle to the right of the square', { kind: 'triangle', color: ink('pink'), rel: 'rightOf', ref: 1 })),
    mem(st('First, write a little a', { kind: 'letter', ch: 'a' }, 'First, write a little A.'), st('Next, draw a circle around it', { kind: 'circle', rel: 'around', ref: 0 }), st('Then draw a green triangle above the circle', { kind: 'triangle', color: ink('green'), rel: 'above', ref: 1 }), st('Last, write the number 7 to the right of the circle', { kind: 'digit', digit: 7, rel: 'rightOf', ref: 1 })),
  ] },
);

/* ---------- section intros ---------- */
line('h_write', 'Writing! Let us write letters and numbers.');
line('h_spell', 'Spelling! Listen to the word, then spell it.');
line('h_puzzle', 'Puzzles! Patterns and lining up.');
line('h_hunt', 'Sound hunt! Listen for the sounds.');
