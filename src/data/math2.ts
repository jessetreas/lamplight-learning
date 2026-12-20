// Math levels 11-20: the rest of the K5 math year (tens and ones, numbers to 100, coins,
// taking away, solid shapes, time, calendar, fractions, measuring).
import { LINES } from './more';

const line = (key: string, text: string) => { LINES[key] = text; return key; };
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

for (let n = 21; n <= 100; n++) line('n' + n, String(n) + '.');
for (let h = 1; h <= 12; h++) line('t_' + h, `${h} o'clock.`);
export const COINS = { penny: { cents: 1, r: 34, fill: '#c97b4a', edge: '#8f4f27' }, nickel: { cents: 5, r: 42, fill: '#cfd3d8', edge: '#8a9099' }, dime: { cents: 10, r: 30, fill: '#dfe2e6', edge: '#9aa0a8' }, quarter: { cents: 25, r: 48, fill: '#d6d9de', edge: '#878d95' } };
export type Coin = keyof typeof COINS;
for (const c of Object.keys(COINS)) { line('c_' + c, c + '.'); line('m2_tap_' + c, `Tap the ${c}.`); }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
DAYS.forEach(d => line('day_' + d.toLowerCase(), d + '.'));
const SEASONS = [
  { name: 'spring', e: '🌸', q: 'Which season has new flowers?' },
  { name: 'summer', e: '☀️', q: 'Which season is hot and sunny?' },
  { name: 'fall', e: '🍂', q: 'Which season has falling leaves?' },
  { name: 'winter', e: '❄️', q: 'Which season has snow?' },
];
SEASONS.forEach(x => { line('se_' + x.name, x.name + '.'); line('se_q_' + x.name, x.q); });
const SOLIDS = [
  { name: 'sphere', e: '⚽', say: 'a sphere, like a ball' },
  { name: 'cube', e: '🎲', say: 'a cube, like a block' },
  { name: 'cylinder', e: '🥫', say: 'a cylinder, like a can' },
  { name: 'cone', e: '🍦', say: 'a cone, like an ice cream cone' },
];
SOLIDS.forEach(x => { line('so_' + x.name, x.name + '.'); line('so_q_' + x.name, `Tap the one shaped like ${x.say}.`); });
line('m2_tens', 'How many in all? Count the tens, then the ones.');
line('m2_cents', 'cents.');
line('m2_howcents', 'How many cents?');
line('m2_time', 'What time is it?');
line('m2_after', 'What day comes after');
line('m2_before', 'What day comes before');
line('m2_half', 'Tap the one cut into halves.');
line('m2_third', 'Tap the one cut into thirds.');
line('m2_fourth', 'Tap the one cut into fourths.');
line('m2_longer', 'Which one is longer?');
line('m2_shorter', 'Which one is shorter?');
line('m2_heavier', 'Which one is heavier?');
line('m2_lighter', 'Which one is lighter?');
line('m2_hot', 'Which one is hot?');
line('m2_cold', 'Which one is cold?');
line('m2_add', 'How many in all?');
line('m2_sub', 'How many are left?');

/** What is drawn on the card. */
export type Show =
  | { k: 'tens'; tens: number; ones: number }
  | { k: 'seq'; seq: string[]; blank: number }
  | { k: 'coins'; coins: Coin[]; labels: boolean }
  | { k: 'clock'; h: number }
  | { k: 'sum'; a: number; b: number; op: '+' | '-'; e: string }
  | { k: 'text'; t: string }
  | { k: 'none' };
/** One answer button. */
export type Choice =
  | { k: 'num'; n: number; suffix?: string }
  | { k: 'text'; t: string }
  | { k: 'emoji'; e: string }
  | { k: 'coin'; c: Coin }
  | { k: 'clock'; h: number }
  | { k: 'frac'; parts: number }
  | { k: 'bar'; len: number };
export type QuizItem = { voice: string[]; show: Show; choices: Choice[]; answer: number; say: string[][]; key: string };

const numChoices = (ans: number, lo: number, hi: number, step = 1) => {
  const set = new Set([ans]);
  for (const d of shuffle([step, -step, 2 * step, -2 * step, 1, -1])) { const v = ans + d; if (v >= lo && v <= hi) set.add(v); if (set.size >= 3) break; }
  return shuffle([...set]);
};
const asNum = (ns: number[], ans: number, suffix?: string, extra: string[] = []): Pick<QuizItem, 'choices' | 'answer' | 'say'> =>
  ({ choices: ns.map(n => ({ k: 'num', n, suffix })), answer: ns.indexOf(ans), say: ns.map(n => ['n' + n, ...extra]) });

const tens = (maxTens: number): QuizItem => {
  const t = ri(1, maxTens), o = ri(0, 9), ans = t * 10 + o;
  return { voice: ['m2_tens'], show: { k: 'tens', tens: t, ones: o }, ...asNum(numChoices(ans, 10, 99, 10), ans), key: 'tens' + ans };
};
const bySeq = (step: number): QuizItem => {
  const start = step === 10 ? 10 * ri(0, 5) : ri(30, 94);
  const seq = Array.from({ length: 5 }, (_, i) => String(start + i * step));
  const ans = Number(seq[4]);
  return { voice: [step === 10 ? 'pz_count10' : 'pz_count1'], show: { k: 'seq', seq, blank: 4 }, ...asNum(numChoices(ans, 0, 100, step === 10 ? 10 : 1), ans), key: 'seq' + step + start };
};
const coinName = (set: Coin[]): QuizItem => {
  const opts = shuffle(set).slice(0, 3), c = pickOne(opts);
  return { voice: ['m2_tap_' + c], show: { k: 'none' }, choices: opts.map(x => ({ k: 'coin', c: x })), answer: opts.indexOf(c), say: opts.map(x => ['c_' + x]), key: 'coin' + c };
};
const coinCount = (kinds: Coin[], max: number): QuizItem => {
  let coins: Coin[] = [], total = 0;
  for (let i = 0; i < 6 && total < max; i++) { const c = pickOne(kinds); if (total + COINS[c].cents > max) break; coins.push(c); total += COINS[c].cents; }
  if (!coins.length) { coins = ['penny']; total = 1; }
  coins.sort((a, b) => COINS[b].cents - COINS[a].cents);
  const step = kinds.includes('nickel') ? 5 : kinds.includes('dime') ? 10 : 1;
  return { voice: ['m2_howcents'], show: { k: 'coins', coins, labels: true }, ...asNum(numChoices(total, 1, 100, step), total, '¢', ['m2_cents']), key: 'cents' + coins.join('') };
};
const sumItem = (op: '+' | '-', max: number): QuizItem => {
  const e = pickOne(['🍎', '🐥', '⭐', '🧁', '🐞', '🌸']);
  let a: number, b: number;
  if (op === '+') { a = ri(1, max - 1); b = ri(1, max - a); } else { a = ri(2, max); b = ri(1, a); }
  const ans = op === '+' ? a + b : a - b;
  return { voice: [op === '+' ? 'm2_add' : 'm2_sub'], show: { k: 'sum', a, b, op, e }, ...asNum(numChoices(ans, 0, max), ans), key: `${a}${op}${b}` };
};
const solid = (): QuizItem => {
  const opts = shuffle(SOLIDS).slice(0, 3), x = pickOne(opts);
  return { voice: ['so_q_' + x.name], show: { k: 'none' }, choices: opts.map(o => ({ k: 'emoji', e: o.e })), answer: opts.indexOf(x), say: opts.map(o => ['so_' + o.name]), key: 'solid' + x.name };
};
const clock = (): QuizItem => {
  const h = ri(1, 12), ns = shuffle([h, ((h + ri(1, 5)) % 12) + 1, ((h + ri(6, 10)) % 12) + 1].filter((v, i, a) => a.indexOf(v) === i));
  return { voice: ['m2_time'], show: { k: 'clock', h }, choices: ns.map(n => ({ k: 'text', t: `${n}:00` })), answer: ns.indexOf(h), say: ns.map(n => ['t_' + n]), key: 'clock' + h };
};
const day = (): QuizItem => {
  const i = ri(0, 6), after = Math.random() < 0.6, ans = DAYS[(i + (after ? 1 : 6)) % 7];
  const opts = shuffle([ans, ...shuffle(DAYS.filter(d => d !== ans && d !== DAYS[i])).slice(0, 2)]);
  return { voice: [after ? 'm2_after' : 'm2_before', 'day_' + DAYS[i].toLowerCase()], show: { k: 'text', t: DAYS[i] }, choices: opts.map(t => ({ k: 'text', t })), answer: opts.indexOf(ans), say: opts.map(t => ['day_' + t.toLowerCase()]), key: 'day' + i + after };
};
const season = (): QuizItem => {
  const x = pickOne(SEASONS), opts = shuffle(SEASONS).slice(0, 3);
  if (!opts.includes(x)) opts[0] = x;
  const o = shuffle(opts);
  return { voice: ['se_q_' + x.name], show: { k: 'none' }, choices: o.map(y => ({ k: 'emoji', e: y.e })), answer: o.indexOf(x), say: o.map(y => ['se_' + y.name]), key: 'season' + x.name };
};
const fraction = (): QuizItem => {
  const want = pickOne([2, 3, 4]), opts = shuffle([2, 3, 4]);
  return { voice: [want === 2 ? 'm2_half' : want === 3 ? 'm2_third' : 'm2_fourth'], show: { k: 'none' }, choices: opts.map(p => ({ k: 'frac', parts: p })), answer: opts.indexOf(want), say: opts.map(() => []), key: 'frac' + want };
};
const measure = (): QuizItem => {
  const kind = pickOne(['long', 'short', 'heavy', 'light', 'hot', 'cold']);
  if (kind === 'long' || kind === 'short') {
    const lens = shuffle([0.45, 0.7, 0.95]), ans = kind === 'long' ? lens.indexOf(Math.max(...lens)) : lens.indexOf(Math.min(...lens));
    return { voice: [kind === 'long' ? 'm2_longer' : 'm2_shorter'], show: { k: 'none' }, choices: lens.map(len => ({ k: 'bar', len })), answer: ans, say: lens.map(() => []), key: 'len' + kind };
  }
  const pairs: Record<string, [string, string]> = { heavy: ['🐘', '🐭'], light: ['🪶', '🧱'], hot: ['🔥', '🧊'], cold: ['⛄', '☀️'] };
  const [yes, no] = pairs[kind], o = shuffle([yes, no]);
  return { voice: ['m2_' + (kind === 'heavy' ? 'heavier' : kind === 'light' ? 'lighter' : kind)], show: { k: 'none' }, choices: o.map(e => ({ k: 'emoji', e })), answer: o.indexOf(yes), say: o.map(() => []), key: 'm' + kind };
};
const many = (n: number, f: () => QuizItem) => Array.from({ length: n }, f);

export type QuizLevel = { name: string; make: () => QuizItem[] };
export const MATH2_LEVELS: QuizLevel[] = [
  { name: 'Tens and ones', make: () => many(7, () => tens(3)) },
  { name: 'Count to 100', make: () => shuffle([...many(4, () => tens(9)), bySeq(10), bySeq(10), bySeq(1)]) },
  { name: 'Pennies and dimes', make: () => shuffle([coinName(['penny', 'dime', 'nickel']), coinName(['penny', 'dime', 'quarter']), ...many(5, () => coinCount(['penny', 'dime'], 40))]) },
  { name: 'Take away to 6', make: () => many(7, () => sumItem('-', 6)) },
  { name: 'Solid shapes', make: () => many(6, solid) },
  { name: 'Nickels and quarters', make: () => shuffle([...many(3, () => coinName(['penny', 'nickel', 'dime', 'quarter'])), ...many(4, () => coinCount(['nickel', 'penny'], 30))]) },
  { name: 'Time to the hour', make: () => many(7, clock) },
  { name: 'Add and take away to 10', make: () => shuffle([...many(4, () => sumItem('+', 10)), ...many(4, () => sumItem('-', 10))]) },
  { name: 'Days and seasons', make: () => shuffle([...many(4, day), ...many(3, season)]) },
  { name: 'Fractions and measuring', make: () => shuffle([...many(4, fraction), ...many(4, measure)]) },
];
