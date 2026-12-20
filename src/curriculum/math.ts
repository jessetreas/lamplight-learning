// Math, kindergarten through 5th grade. The order follows the usual Christian-school scope
// and sequence (number sense and facts early, then place value, regrouping, the four operations,
// fractions and decimals), and every problem is made fresh each time a level is played.
import { Course, Grade, Item, Visual, mc, mcNum, one, pick, rnd, shuffle } from '../core/types';
import { Day, Week, genWeek, mix, yearCourse } from './year';
import { F } from '../core/faith';

const N = (n: number) => String(n);
const many = (n: number, f: (i: number) => Item): Item[] => Array.from({ length: n }, (_, i) => f(i));
const num = (say: string, answer: number | string, extra: Partial<Extract<Item, { k: 'number' }>> = {}): Item => ({ k: 'number', say, answer, ...extra });
const big = (text: string): Visual => ({ v: 'big', text, font: 'math' });
const EMOJI = ['🍎', '⭐', '🐟', '🌸', '🎈', '🐞', '🍪', '🚗', '🦋', '🍓'];
const NAMES = ['Sam', 'Ana', 'Ben', 'Mia', 'Eli', 'Ruth', 'Noah', 'Lily', 'Caleb', 'Grace', 'Jon', 'Hope', 'Levi', 'Faith', 'Seth', 'Joy'];
const nm = () => one(NAMES);

/* ---------- word problems with everyday and church-life settings ---------- */
function addStory(a: number, b: number): string {
  const n = nm();
  return one([
    `${n} had ${a} crayons. A friend gave ${n} ${b} more. How many crayons does ${n} have now?`,
    `There were ${a} children at ${F('Sunday school', 'the library')}. Then ${b} more came. How many children are there now?`,
    `${n} picked ${a} apples and then ${b} more apples. How many apples did ${n} pick in all?`,
    `The choir has ${a} boys and ${b} girls. How many children are in the choir?`,
    `${n} put ${a} cans in the food drive box. Then ${n} added ${b} more. How many cans are in the box?`,
  ]);
}
function subStory(a: number, b: number): string {
  const n = nm();
  return one([
    `${n} had ${a} stickers and gave ${b} away. How many stickers are left?`,
    `There were ${a} cookies on the plate. The children ate ${b}. How many cookies are left?`,
    `${a} birds sat on a fence. ${b} flew away. How many birds are still on the fence?`,
    `The class made ${a} cards for ${F('the church shut-ins', 'the nursing home')}. They have handed out ${b}. How many are left to give?`,
  ]);
}
function mulStory(a: number, b: number): string {
  const n = nm();
  return one([
    `There are ${a} tables at the ${F('church', 'park')} picnic. Each table has ${b} chairs. How many chairs are there?`,
    `${n} has ${a} bags with ${b} marbles in each bag. How many marbles does ${n} have?`,
    F(`A missionary packed ${a} boxes with ${b} Bibles in each box. How many Bibles did she pack?`, `A librarian packed ${a} boxes with ${b} books in each box. How many books did she pack?`),
    `There are ${a} rows of flowers with ${b} flowers in each row. How many flowers are there?`,
  ]);
}
function divStory(total: number, groups: number): string {
  return one([
    `${total} children split into ${groups} equal teams. How many children are on each team?`,
    `The teacher shares ${total} pencils equally among ${groups} tables. How many pencils does each table get?`,
    `${total} cookies are packed equally into ${groups} boxes. How many cookies go in each box?`,
  ]);
}

/* ---------- kindergarten ---------- */
const countIt = (max: number): Item => { const n = rnd(1, max), e = one(EMOJI); return mcNum('How many do you see?', n, { visual: { v: 'count', e, n } }, 1); };
const whichMore = (max: number): Item => {
  let a = rnd(0, max), b = rnd(0, max); while (a === b) b = rnd(0, max);
  return mc('Which number is bigger?', N(Math.max(a, b)), [N(Math.min(a, b))]);
};
const addPics = (max: number): Item => {
  const a = rnd(1, max - 1), b = rnd(1, max - a), e = one(EMOJI);
  return mcNum(`${a} plus ${b}. How many in all?`, a + b, { read: `${a} + ${b} = ?`, visual: { v: 'emoji', items: [...Array(a).fill(e), '➕', ...Array(b).fill(e)], size: 48 } }, 1);
};
const subPics = (max: number): Item => {
  const a = rnd(2, max), b = rnd(1, a - 1);
  return mcNum(`${a} take away ${b}. How many are left?`, a - b, { read: `${a} − ${b} = ?`, visual: { v: 'emoji', items: [...Array(a - b).fill('🍎'), ...Array(b).fill('❌')], size: 48 } }, 1);
};
const nextNum = (max: number): Item => { const a = rnd(1, max - 1); return mcNum(`What number comes after ${a}?`, a + 1, { read: `${a}, ?` }, 1); };
const before = (max: number): Item => { const a = rnd(2, max); return mcNum(`What number comes before ${a}?`, a - 1, { read: `?, ${a}` }, 1); };
const shape2d = (): Item => { const sh = one(['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus']); return mc('What shape is this?', sh, pick(['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'rhombus'].filter(x => x !== sh), 2), { visual: { v: 'shape', shape: sh } }); };
const tenFrame = (max: number): Item => { const n = rnd(1, max); return mcNum('How many dots are in the ten frame?', n, { visual: { v: 'tenframe', n } }, 1); };
const hour = (): Item => { const h = rnd(1, 12); return mc("What time does the clock say?", `${h}:00`, [`${(h % 12) + 1}:00`, `${h}:30`], { visual: { v: 'clock', h, m: 0 } }); };
const coinName = (set: ('p' | 'n' | 'd' | 'q')[]): Item => {
  const NAMES: Record<string, [string, number]> = { p: ['penny', 1], n: ['nickel', 5], d: ['dime', 10], q: ['quarter', 25] };
  const c = one(set);
  return one([
    () => mc('What coin is this?', NAMES[c][0], set.filter(x => x !== c).map(x => NAMES[x][0]), { visual: { v: 'coins', coins: [c] } }),
    () => mc(`How much is a ${NAMES[c][0]} worth?`, `${NAMES[c][1]} cents`, set.filter(x => x !== c).map(x => `${NAMES[x][1]} cents`), { visual: { v: 'coins', coins: [c] } }),
  ])();
};
const pattern = (): Item => {
  const [a, b, c] = pick(EMOJI, 3);
  const unit = one([[a, b], [a, a, b], [a, b, c], [a, b, b]]);
  const seq = Array.from({ length: unit.length * 2 + 1 }, (_, i) => unit[i % unit.length]);
  const ans = unit[seq.length % unit.length];
  return mc('What comes next in the pattern?', ans, [a, b, c].filter(x => x !== ans).slice(0, 2), { visual: { v: 'emoji', items: [...seq, '❓'], size: 46 } });
};
const ordinal = (): Item => {
  const row = pick(['🐶', '🐱', '🐰', '🐻', '🐸', '🐵', '🦊', '🐷'], 5), k = rnd(0, 4), ord = ['first', 'second', 'third', 'fourth', 'fifth'][k];
  return mc(`Which animal is ${ord} in line?`, row[k], row.filter((_, i) => i !== k).slice(0, 3), { visual: { v: 'emoji', items: ['➡️', ...row], size: 52 } });
};
const half = (): Item => { const isHalf = Math.random() < 0.5; return mc('Is this shape cut in half (two equal parts)?', isHalf ? 'Yes' : 'No', [isHalf ? 'No' : 'Yes'], { visual: { v: 'fraction', num: 1, den: isHalf ? 2 : one([3, 4]), shape: 'pie' } }); };
const countBy = (step: number, max: number): Item => { const start = step * rnd(1, Math.max(1, max / step - 3)), seq = [0, 1, 2].map(i => start + i * step); return mcNum(`Count by ${step}s. ${seq.join(', ')}, what comes next?`, start + 3 * step, { read: seq.join(', ') + ', ?' }, step); };
const compareSign = (max: number): Item => { const a = rnd(0, max), b = rnd(0, max); return mc(`Which sign goes between ${a} and ${b}?`, a > b ? '>' : a < b ? '<' : '=', ['>', '<', '='].filter(x => x !== (a > b ? '>' : a < b ? '<' : '=')), { read: `${a}  ?  ${b}` }); };


/* ---------- 1st grade ---------- */
const fact = (op: '+' | '-', max: number, word = false): Item => {
  if (op === '+') { const a = rnd(0, max), b = rnd(0, max - a); return num(word ? addStory(a, b) : `${a} plus ${b}`, a + b, { read: word ? undefined : `${a} + ${b} =`, visual: word ? undefined : big(`${a} + ${b}`) }); }
  const a = rnd(1, max), b = rnd(0, a); return num(word ? subStory(a, b) : `${a} minus ${b}`, a - b, { read: word ? undefined : `${a} − ${b} =`, visual: word ? undefined : big(`${a} − ${b}`) });
};
const placeTens = (max: number): Item => { const n = rnd(11, max), t = Math.floor(n / 10), o = n % 10; return num('What number do the blocks show?', n, { visual: { v: 'blocks', hundreds: 0, tens: t, ones: o } }); };
const tensDigit = (max: number): Item => { const n = rnd(10, max); const which = one(['tens', 'ones']); return num(`In the number ${n}, what digit is in the ${which} place?`, which === 'tens' ? Math.floor(n / 10) % 10 : n % 10, { visual: big(String(n)) }); };
const halfHour = (): Item => { const h = rnd(1, 12), m = one([0, 30]); return mc('What time does the clock say?', `${h}:${m ? '30' : '00'}`, [`${h}:${m ? '00' : '30'}`, `${(h % 12) + 1}:${m ? '30' : '00'}`, `6:${h < 10 ? '0' + h : h}`.slice(0, 4)], { visual: { v: 'clock', h, m } }); };
const coinCount = (set: ('p' | 'n' | 'd' | 'q')[], n: number): Item => {
  const V = { p: 1, n: 5, d: 10, q: 25 } as const;
  const coins = Array.from({ length: n }, () => one(set)).sort((a, b) => V[b] - V[a]);
  const tot = coins.reduce((t, c) => t + V[c], 0);
  return num('How many cents are these coins worth?', tot, { visual: { v: 'coins', coins }, unit: '¢' });
};
const oddEven = (max: number): Item => { const n = rnd(1, max); return mc(`Is ${n} odd or even?`, n % 2 ? 'odd' : 'even', [n % 2 ? 'even' : 'odd'], { visual: big(String(n)) }); };
const missingAddend = (max: number): Item => { const a = rnd(0, max), c = rnd(a, max); return num(`${a} plus what number makes ${c}?`, c - a, { visual: big(`${a} + ? = ${c}`) }); };
const twoDigitAdd = (regroup: boolean, op: '+' | '-' = '+'): Item => {
  let a: number, b: number;
  for (;;) {
    a = rnd(10, 99); b = rnd(10, 99);
    if (op === '-' && b > a) [a, b] = [b, a];
    const carry = op === '+' ? (a % 10) + (b % 10) >= 10 : (a % 10) < (b % 10);
    if (carry === regroup && (op === '-' || a + b < 200)) break;
  }
  return num(`Solve: ${a} ${op === '+' ? 'plus' : 'minus'} ${b}`, op === '+' ? a + b : a - b, { visual: { v: 'vertical', top: String(a), bottom: String(b), op } });
};
const fractionName = (dens: number[]): Item => { const d = one(dens), n = rnd(1, d - 1 || 1); const name = (x: number, y: number) => `${x}/${y}`; return mc('What fraction is shaded?', name(n, d), [name(d - n || 1, d), name(n, d + 1), name(1, n + 1)].filter(x => x !== name(n, d)), { visual: { v: 'fraction', num: n, den: d, shape: one(['pie', 'bar']) } }); };
const measureIn = (): Item => { const len = rnd(1, 7); return num('How many inches long is the bar?', len, { visual: { v: 'ruler', length: len, unit: 'in' }, unit: 'inches' }); };
const graphRead = (): Item => {
  const labels = pick(['🍎', '🍌', '🍇', '🍊', '🍓'], 4), values = labels.map(() => rnd(1, 8)), k = rnd(0, 3);
  return one([
    () => num(`How many children like ${labels[k]} best?`, values[k], { visual: { v: 'bars', labels, values, title: 'Favorite Fruit' } }),
    () => { const mx = Math.max(...values); const i = values.indexOf(mx); return values.filter(v => v === mx).length > 1 ? num('How many children voted in all?', values.reduce((a, b) => a + b, 0), { visual: { v: 'bars', labels, values, title: 'Favorite Fruit' } }) : mc('Which fruit got the most votes?', labels[i], labels.filter((_, j) => j !== i).slice(0, 3), { visual: { v: 'bars', labels, values, title: 'Favorite Fruit' } }); },
  ])();
};
const numberWord = (): Item => { const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']; const n = rnd(0, 20); return mc(`Which word means ${n}?`, W[n], pick(W.filter((_, i) => i !== n), 2), { visual: big(String(n)) }); };


/* ---------- 2nd grade ---------- */
const place3 = (): Item => { const h = rnd(1, 9), t = rnd(0, 9), o = rnd(0, 9), n = h * 100 + t * 10 + o; return one([
  () => num('What number do the blocks show?', n, { visual: { v: 'blocks', hundreds: h, tens: t, ones: o } }),
  () => { const which = one(['hundreds', 'tens', 'ones']); return num(`What digit is in the ${which} place of ${n}?`, which === 'hundreds' ? h : which === 'tens' ? t : o, { visual: big(String(n)) }); },
  () => num(`Write the number: ${h} hundreds, ${t} tens, and ${o} ones.`, n),
])(); };
const add3 = (op: '+' | '-', digits = 3): Item => {
  const lo = 10 ** (digits - 1), hi = 10 ** digits - 1;
  let a = rnd(lo, hi), b = rnd(lo, hi);
  if (op === '-' && b > a) [a, b] = [b, a];
  if (op === '+' && a + b > 10 ** digits * 1.5) b = rnd(lo, Math.max(lo, hi - a));
  return num(`Solve: ${a} ${op === '+' ? 'plus' : 'minus'} ${b}`, op === '+' ? a + b : a - b, { visual: { v: 'vertical', top: String(a), bottom: String(b), op } });
};
const time5 = (): Item => { const h = rnd(1, 12), m = 5 * rnd(0, 11), t = `${h}:${String(m).padStart(2, '0')}`; return mc('What time does the clock say?', t, [`${(h % 12) + 1}:${String(m).padStart(2, '0')}`, `${h}:${String((m + 15) % 60).padStart(2, '0')}`, `${Math.max(1, m / 5)}:${String(h * 5 % 60).padStart(2, '0')}`].filter(x => x !== t), { visual: { v: 'clock', h, m } }); };
const round10 = (): Item => { const n = rnd(11, 99); return num(`Round ${n} to the nearest ten.`, Math.round(n / 10) * 10, { visual: { v: 'numberline', from: Math.floor(n / 10) * 10, to: Math.floor(n / 10) * 10 + 10, step: 1, mark: n } }); };
const mulIntro = (facts: number[]): Item => { const a = one(facts), b = rnd(1, 10); return one([
  () => num(`${b} groups of ${a}. How many in all?`, a * b, { visual: { v: 'array', rows: Math.min(b, 6), cols: a }, read: b > 6 ? `${b} × ${a} = ?` : undefined }),
  () => num(`${a} times ${b}`, a * b, { visual: big(`${a} × ${b}`) }),
])(); };
const moneyTotal = (): Item => coinCount(['p', 'n', 'd', 'q'], rnd(3, 6));
const evenOddSum = (): Item => fact(one(['+', '-']), 20, true);


/* ---------- 3rd grade ---------- */
const mulFact = (tables: number[], max = 12): Item => { const a = one(tables), b = rnd(0, max); return num(`${a} times ${b}`, a * b, { visual: big(`${a} × ${b}`) }); };
const divFact = (tables: number[]): Item => { const a = one(tables), q = rnd(1, 12); return num(`${a * q} divided by ${a}`, q, { visual: big(`${a * q} ÷ ${a}`) }); };
const round100 = (): Item => { const n = rnd(101, 9999), to = one([10, 100, 1000].filter(t => t < n)); return num(`Round ${n.toLocaleString('en-US')} to the nearest ${to.toLocaleString('en-US')}.`, Math.round(n / to) * to); };
const place4 = (): Item => { const n = rnd(1000, 99999), places = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'], k = rnd(0, String(n).length - 1); return num(`What digit is in the ${places[k]} place of ${n.toLocaleString('en-US')}?`, Math.floor(n / 10 ** k) % 10, { visual: big(n.toLocaleString('en-US')) }); };
const fracCompare = (): Item => {
  const d = one([3, 4, 5, 6, 8]), a = rnd(1, d - 1); let b = rnd(1, d - 1); while (b === a) b = rnd(1, d - 1);
  return mc(`Which is greater: ${a}/${d} or ${b}/${d}?`, `${Math.max(a, b)}/${d}`, [`${Math.min(a, b)}/${d}`]);
};
const equivFrac = (): Item => { const d = one([2, 3, 4, 5]), n = rnd(1, d - 1), k = rnd(2, 4); return num(`${n}/${d} = ?/${d * k}. What is the missing top number?`, n * k, { visual: { v: 'fraction', num: n, den: d, shape: 'bar' } }); };
const elapsed = (): Item => { const h = rnd(1, 10), m = 5 * rnd(0, 11), add = 5 * rnd(3, 18), end = h * 60 + m + add; const eh = Math.floor(end / 60) > 12 ? Math.floor(end / 60) - 12 : Math.floor(end / 60); return mc(`It is ${h}:${String(m).padStart(2, '0')}. What time will it be in ${add} minutes?`, `${eh}:${String(end % 60).padStart(2, '0')}`, [`${eh}:${String((end + 10) % 60).padStart(2, '0')}`, `${eh === 12 ? 1 : eh + 1}:${String(end % 60).padStart(2, '0')}`, `${h}:${String((m + add) % 60).padStart(2, '0')}`]); };
const timeMin = (): Item => { const h = rnd(1, 12), m = rnd(0, 59), t = `${h}:${String(m).padStart(2, '0')}`; return mc('What time does the clock say?', t, [`${h}:${String((m + 5) % 60).padStart(2, '0')}`, `${(h % 12) + 1}:${String(m).padStart(2, '0')}`].filter(x => x !== t), { visual: { v: 'clock', h, m } }); };
const change = (): Item => { const cost = rnd(11, 95), paid = cost <= 50 ? one([50, 100]) : 100; return num(`Something costs ${cost} cents. You pay with ${paid === 100 ? 'a dollar' : 'two quarters'}. How much change do you get?`, paid - cost, { unit: '¢' }); };
const areaPerim = (): Item => { const w = rnd(2, 9), h = rnd(2, 9); return one([
  () => num(`A rectangle is ${w} units long and ${h} units wide. What is its area?`, w * h, { visual: { v: 'array', rows: h, cols: w }, unit: 'square units' }),
  () => num(`A rectangle is ${w} feet long and ${h} feet wide. What is its perimeter?`, 2 * (w + h), { unit: 'feet' }),
])(); };
const ROMAN: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const toRoman = (n: number) => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const roman = (max: number): Item => { const n = rnd(1, max); return one([
  () => num(`What number is the Roman numeral ${toRoman(n)}?`, n, { visual: big(toRoman(n)) }),
  () => mc(`Which Roman numeral means ${n}?`, toRoman(n), [toRoman(n + 1), toRoman(Math.max(1, n - 1)), toRoman(n + 10 <= max ? n + 10 : Math.max(1, n - 5))].filter(x => x !== toRoman(n))),
])(); };
const unitConv = (): Item => one([
  () => { const f = rnd(2, 9); return num(`How many inches are in ${f} feet?`, f * 12, { unit: 'inches' }); },
  () => { const y = rnd(2, 9); return num(`How many feet are in ${y} yards?`, y * 3, { unit: 'feet' }); },
  () => { const g = rnd(2, 8); return num(`How many quarts are in ${g} gallons?`, g * 4, { unit: 'quarts' }); },
  () => { const h = rnd(2, 6); return num(`How many minutes are in ${h} hours?`, h * 60, { unit: 'minutes' }); },
  () => { const w = rnd(2, 8); return num(`How many days are in ${w} weeks?`, w * 7, { unit: 'days' }); },
  () => { const d = rnd(2, 9); return num(`How many cents are in ${d} dollars?`, d * 100, { unit: '¢' }); },
])();


/* ---------- 4th grade ---------- */
const multiMul = (aD: number, bD: number): Item => { const a = rnd(10 ** (aD - 1), 10 ** aD - 1), b = rnd(Math.max(2, 10 ** (bD - 1)), 10 ** bD - 1); return num(`Solve: ${a} times ${b}`, a * b, { visual: { v: 'vertical', top: String(a), bottom: String(b), op: '×' } }); };
const longDiv = (dD: number, rem: boolean): Item => { const d = dD === 1 ? rnd(2, 9) : rnd(11, 39), q = rnd(dD === 1 ? 12 : 11, dD === 1 ? 299 : 99), r = rem ? rnd(1, d - 1) : 0; const n = d * q + r; return rem ? num(`${n} divided by ${d}. What is the remainder?`, r, { visual: big(`${n} ÷ ${d}`) }) : num(`${n} divided by ${d}`, q, { visual: big(`${n} ÷ ${d}`) }); };
const factors = (): Item => one([
  () => { const n = one([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 48]); const f = Array.from({ length: n }, (_, i) => i + 1).filter(i => n % i === 0); return num(`How many factors does ${n} have?`, f.length); },
  () => { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], C = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 22, 25, 27, 33, 35, 39, 49]; const isP = Math.random() < 0.5, n = isP ? one(P) : one(C); return mc(`Is ${n} prime or composite?`, isP ? 'prime' : 'composite', [isP ? 'composite' : 'prime'], { why: isP ? `${n} has only two factors, 1 and itself.` : `${n} has more than two factors.` }); },
  () => { const a = rnd(2, 9), k = rnd(2, 9); return mc(`Which number is a multiple of ${a}?`, String(a * k), [a * k + 1, a * k - 1, a * k + (a > 2 ? 2 : 3)].map(String)); },
])();
const fracAddLike = (op: '+' | '-'): Item => { const d = one([5, 6, 8, 10, 12]), a = rnd(1, d - 2), b = op === '+' ? rnd(1, d - a - 1) : rnd(1, a); return num(`${a}/${d} ${op === '+' ? 'plus' : 'minus'} ${b}/${d} equals how many ${d}ths? Type the top number.`, op === '+' ? a + b : a - b, { visual: big(`${a}/${d} ${op} ${b}/${d} = ?/${d}`) }); };
const mixed = (): Item => { const d = one([3, 4, 5, 6, 8]), w = rnd(1, 4), n = rnd(1, d - 1); return one([
  () => num(`Change ${w} and ${n}/${d} to an improper fraction. What is the top number?`, w * d + n, { visual: big(`${w} ${n}/${d} = ?/${d}`) }),
  () => num(`${w * d + n}/${d} as a mixed number has how many wholes?`, w, { visual: big(`${w * d + n}/${d}`) }),
])(); };
const decimals = (): Item => one([
  () => { const n = rnd(1, 99); return mc(`Which decimal means ${n} hundredths?`, (n / 100).toFixed(2), [(n / 10).toFixed(1), (n / 1000).toFixed(3), String(n)]); },
  () => { const a = rnd(1, 99) / 10; let b = rnd(1, 99) / 10; while (b === a) b = rnd(1, 99) / 10; return mc(`Which is greater: ${a} or ${b}?`, String(Math.max(a, b)), [String(Math.min(a, b))]); },
  () => { const t = rnd(1, 9); return mc(`What fraction is the same as 0.${t}?`, `${t}/10`, [`${t}/100`, `1/${t}`, `${t}/1`]); },
  () => { const a = rnd(10, 99) / 10, b = rnd(10, 99) / 10; return num(`${a} plus ${b}`, +(a + b).toFixed(1), { visual: big(`${a} + ${b}`) }); },
])();
const geometry4 = (): Item => one([
  () => mc('What kind of angle is exactly 90 degrees?', 'right angle', ['acute angle', 'obtuse angle', 'straight angle']),
  () => mc('An angle smaller than a right angle is called...', 'acute', ['obtuse', 'right', 'straight']),
  () => mc('An angle bigger than a right angle but less than a straight line is...', 'obtuse', ['acute', 'right', 'parallel']),
  () => mc('Lines that never meet are called...', 'parallel lines', ['perpendicular lines', 'intersecting lines', 'rays']),
  () => mc('Lines that cross to make square corners are...', 'perpendicular', ['parallel', 'curved', 'equal']),
  () => mc('How many sides does a hexagon have?', '6', ['5', '8', '7'], { visual: { v: 'shape', shape: 'hexagon' } }),
  () => mc('How many sides does an octagon have?', '8', ['6', '10', '7'], { visual: { v: 'shape', shape: 'octagon' } }),
  () => mc('A triangle with all three sides equal is...', 'equilateral', ['isosceles', 'scalene', 'right']),
  () => mc('How many degrees are in a full circle?', '360', ['180', '90', '100']),
])();
const avg = (): Item => { const k = rnd(3, 5), m = rnd(5, 30), vals = Array.from({ length: k - 1 }, () => m + rnd(-4, 4)); vals.push(m * k - vals.reduce((a, b) => a + b, 0)); return num(`What is the average of ${vals.join(', ')}?`, m); };


/* ---------- 5th grade ---------- */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const fracUnlike = (op: '+' | '-'): Item => {
  let d1 = one([2, 3, 4, 5, 6]), d2 = one([3, 4, 6, 8, 10]); while (d1 === d2) d2 = one([3, 4, 6, 8, 10]);
  const n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), L2 = lcm(d1, d2);
  let top = op === '+' ? n1 * (L2 / d1) + n2 * (L2 / d2) : n1 * (L2 / d1) - n2 * (L2 / d2);
  if (top <= 0) return fracUnlike('+');
  return num(`${n1}/${d1} ${op === '+' ? 'plus' : 'minus'} ${n2}/${d2}. Using ${L2} as the common denominator, what is the top number?`, top, { visual: big(`${n1}/${d1} ${op} ${n2}/${d2} = ?/${L2}`) });
};
const fracMul = (): Item => { const b = rnd(2, 6), d = rnd(3, 7), a = rnd(1, b - 1), c = rnd(1, d - 1); return mc(`${a}/${b} times ${c}/${d} =`, `${a * c}/${b * d}`, [`${a + c}/${b + d}`, `${a * d}/${b * c}`, `${a * c}/${b + d}`], { visual: big(`${a}/${b} × ${c}/${d}`) }); };
const simplify = (): Item => { const d = one([4, 6, 8, 9, 10, 12, 15, 16, 18, 20]), n = rnd(2, d - 1), g = gcd(n, d); if (g === 1) return simplify(); return mc(`Write ${n}/${d} in simplest form.`, `${n / g}/${d / g}`, [`${n}/${d}`, `${Math.max(1, n / g - 1)}/${d / g}`, `${n / g}/${d / g + 1}`], { visual: big(`${n}/${d}`) }); };
const decOps = (): Item => one([
  () => { const a = rnd(11, 99) / 10, b = rnd(2, 9); return num(`${a} times ${b}`, +(a * b).toFixed(1), { visual: big(`${a} × ${b}`) }); },
  () => { const a = rnd(100, 999) / 100, b = rnd(100, 999) / 100; return num(`${Math.max(a, b)} minus ${Math.min(a, b)}`, +(Math.abs(a - b)).toFixed(2), { visual: big(`${Math.max(a, b)} − ${Math.min(a, b)}`) }); },
  () => { const n = rnd(1, 999) / 100, to = one(['tenth', 'whole number']); return num(`Round ${n} to the nearest ${to}.`, to === 'tenth' ? +(Math.round(n * 10) / 10).toFixed(1) : Math.round(n)); },
  () => { const q = rnd(11, 99) / 10, d = rnd(2, 9); return num(`${(q * d).toFixed(1)} divided by ${d}`, q, { visual: big(`${(q * d).toFixed(1)} ÷ ${d}`) }); },
])();
const percent = (): Item => one([
  () => { const p = one([10, 20, 25, 50, 75]), n = one([20, 40, 60, 80, 100, 200]); return num(`What is ${p} percent of ${n}?`, (p * n) / 100); },
  () => { const n = rnd(1, 99); return mc(`What is ${n}/100 as a percent?`, `${n}%`, [`${n / 10}%`, `${100 - n}%`, `${n * 10}%`]); },
  () => mc('What percent is the same as one half?', '50%', ['25%', '12%', '20%']),
  () => mc('What percent is the same as one fourth?', '25%', ['4%', '40%', '75%']),
])();
const orderOps = (): Item => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return one([
  () => num(`Solve using the order of operations: ${a} + ${b} × ${c}`, a + b * c, { visual: big(`${a} + ${b} × ${c}`) }),
  () => num(`Solve: (${a} + ${b}) × ${c}`, (a + b) * c, { visual: big(`(${a} + ${b}) × ${c}`) }),
  () => num(`Solve: ${a * b} ÷ ${b} + ${c}`, a + c, { visual: big(`${a * b} ÷ ${b} + ${c}`) }),
])(); };
const expo = (): Item => { const b = rnd(2, 10), e = b > 5 ? 2 : rnd(2, 3); return num(`What is ${b} to the power of ${e}?`, b ** e, { visual: big(`${b}${e === 2 ? '²' : '³'}`) }); };
const volume = (): Item => { const l = rnd(2, 9), w = rnd(2, 6), h = rnd(2, 6); return num(`A box is ${l} cm long, ${w} cm wide, and ${h} cm tall. What is its volume?`, l * w * h, { unit: 'cubic cm' }); };
const gcfLcm = (): Item => { const a = rnd(2, 12) * one([2, 3]), b = rnd(2, 12) * one([2, 3]); return Math.random() < 0.5 ? num(`What is the greatest common factor of ${a} and ${b}?`, gcd(a, b)) : num(`What is the least common multiple of ${a % 12 || 4} and ${b % 9 || 6}?`, lcm(a % 12 || 4, b % 9 || 6)); };
const ratio = (): Item => { const a = rnd(2, 9), b = rnd(2, 9), k = rnd(2, 5); return num(`The ratio of boys to girls is ${a} to ${b}. If there are ${a * k} boys, how many girls are there?`, b * k); };
const coord = (): Item => { const x = rnd(0, 9), y = rnd(0, 9); return mc(`Start at (0, 0). Go right ${x} and up ${y}. What point are you at?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y + 1})`].filter(p => p !== `(${x}, ${y})`)); };
const longDiv2 = (): Item => longDiv(2, Math.random() < 0.3);



/* ---------- more generators for a full year ---------- */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayWeek = (): Item => one([
  () => { const i = rnd(0, 5); return mc(`What day comes after ${DAYS[i]}?`, DAYS[i + 1], pick(DAYS.filter((_, j) => j !== i + 1), 2)); },
  () => { const i = rnd(1, 6); return mc(`What day comes before ${DAYS[i]}?`, DAYS[i - 1], pick(DAYS.filter((_, j) => j !== i - 1), 2)); },
  () => mc('How many days are in a week?', '7', ['5', '10', '12']),
  () => F('x', 'y') === 'x' ? mc('What day do many families go to church?', 'Sunday', ['Tuesday', 'Thursday']) : mc('What day comes after Saturday?', 'Sunday', ['Friday', 'Monday']),
])();
const monthQ = (): Item => one([
  () => { const i = rnd(0, 10); return mc(`What month comes after ${MONTHS[i]}?`, MONTHS[i + 1], pick(MONTHS.filter((_, j) => j !== i + 1), 2)); },
  () => mc('How many months are in a year?', '12', ['7', '10', '30']),
  () => F('x', 'y') === 'x' ? mc('In what month do we celebrate Christmas?', 'December', ['July', 'March']) : mc('In what month is New Year\'s Day?', 'January', ['July', 'March']),
  () => { const i = rnd(0, 11); return num(`${MONTHS[i]} is month number what?`, i + 1); },
])();
const longer = (): Item => { const a = rnd(2, 9); let b = rnd(2, 9); while (b === a) b = rnd(2, 9); const bigger = Math.random() < 0.5; return mc(`The red ribbon is ${a} blocks long. The blue ribbon is ${b} blocks long. Which is ${bigger ? 'longer' : 'shorter'}?`, (bigger ? a > b : a < b) ? 'red' : 'blue', [(bigger ? a > b : a < b) ? 'blue' : 'red'], { visual: { v: 'emoji', items: [...Array(a).fill('🟥'), '  ', ...Array(b).fill('🟦')], size: 34 } }); };
const doubles = (d: Day): Item => { const a = rnd(1, d === 1 ? 5 : 10); return num(`Doubles! ${a} plus ${a}`, a * 2, { visual: big(`${a} + ${a}`) }); };
const make10 = (): Item => { const a = rnd(0, 10); return num(`${a} and what number make 10?`, 10 - a, { visual: { v: 'tenframe', n: a } }); };
const shape3d = (): Item => { const all = ['cube', 'sphere', 'cylinder', 'cone', 'pyramid']; const s = one(all); return mc('What solid shape is this?', s, pick(all.filter(x => x !== s), 2), { visual: { v: 'shape', shape: s } }); };
const oneMoreLess = (max: number) => (): Item => { const n = rnd(1, max - 1), more = Math.random() < 0.5; return mcNum(`What is one ${more ? 'more' : 'less'} than ${n}?`, more ? n + 1 : n - 1, { visual: { v: 'count', e: one(EMOJI), n: Math.min(n, 20) } }, 1); };
const tenMoreLess = (): Item => { const n = rnd(11, 89), more = Math.random() < 0.5; return num(`What is ten ${more ? 'more' : 'less'} than ${n}?`, more ? n + 10 : n - 10, { visual: big(String(n)) }); };
const countBack = (max: number) => (): Item => { const s = rnd(4, max), seq = [s, s - 1, s - 2]; return mcNum(`Count back. ${seq.join(', ')}, what comes next?`, s - 3, { read: seq.join(', ') + ', ?' }, 1); };
const sortHunt = (): Item => { const isOdd = Math.random() < 0.5; const want = (n: number) => (n % 2 === 1) === isOdd; const all = Array.from({ length: 20 }, (_, i) => i + 1); const nums = shuffle([...pick(all.filter(want), rnd(2, 3)), ...pick(all.filter(n => !want(n)), 3)]); return { k: 'hunt', say: `Tap every ${isOdd ? 'odd' : 'even'} number.`, label: isOdd ? 'Odd' : 'Even', cards: nums.map(n => ({ e: String(n), name: String(n), yes: (n % 2 === 1) === isOdd })) }; };
const shapeHunt = (): Item => { const target = one(['circle', 'square', 'triangle', 'rectangle']); const map: Record<string, string> = { circle: '⚪', square: '🟧', triangle: '🔺', rectangle: '▬' }; const cards = shuffle([...Array(3).fill(target), ...pick(Object.keys(map).filter(k => k !== target), 3)]).map(n => ({ e: map[n], name: n, yes: n === target })); return { k: 'hunt', say: `Tap every ${target}.`, label: target, cards }; };
const weigh = (): Item => { const pairs: [string, string, string][] = [['🐘', '🐭', 'elephant'], ['🚗', '🚲', 'car'], ['🎳', '🪶', 'bowling ball'], ['🍉', '🍇', 'watermelon'], ['🪨', '🍃', 'rock']]; const [a, b, heavy] = one(pairs); const swap = Math.random() < 0.5; return mc('Which one is heavier?', a, [b], { visual: { v: 'emoji', items: swap ? [b, a] : [a, b], size: 70 }, why: `The ${heavy} is heavier.` }); };
const expanded = (digits: number) => (): Item => { const n = rnd(10 ** (digits - 1), 10 ** digits - 1); const parts = String(n).split('').map((c, i, arr) => Number(c) * 10 ** (arr.length - 1 - i)).filter(x => x > 0); return one([
  () => num(`What number is ${parts.join(' + ')}?`, n, { visual: big(parts.join(' + ')) }),
  () => mc(`Which is the expanded form of ${n.toLocaleString('en-US')}?`, parts.join(' + '), [parts.map(p => p / 10 || p).join(' + '), String(n).split('').join(' + '), parts.slice().reverse().map((p, i) => i === 0 ? p * 10 : p).join(' + ')]),
])(); };
const tally = (): Item => { const n = rnd(3, 17); const marks = '𝍸 '.repeat(Math.floor(n / 5)) + '|'.repeat(n % 5); return num('How many do these tally marks show?', n, { visual: { v: 'big', text: marks.trim() || '|' } }); };
const estimate = (): Item => { const a = rnd(11, 89), b = rnd(11, 89), r = (x: number) => Math.round(x / 10) * 10; return mc(`Estimate by rounding to tens: ${a} + ${b} is about...`, String(r(a) + r(b)), [String(r(a) + r(b) + 10), String(r(a) + r(b) - 10), String(a + b + 20)]); };
const perimShape = (): Item => { const sides = rnd(3, 6), len = rnd(2, 9), names = ['', '', '', 'triangle', 'square', 'pentagon', 'hexagon']; return num(`Each side of this ${names[sides]} is ${len} cm. What is the perimeter?`, sides * len, { visual: { v: 'shape', shape: names[sides] }, unit: 'cm' }); };
const temp = (): Item => one([
  () => mc('Water freezes at what temperature in Fahrenheit?', '32°F', ['0°F', '100°F', '212°F']),
  () => mc('Water boils at what temperature in Fahrenheit?', '212°F', ['100°F', '32°F', '50°F']),
  () => mc('Which temperature is best for swimming outside?', '90°F', ['20°F', '40°F', '0°F']),
  () => { const a = rnd(20, 60), b = rnd(5, 25); return num(`It was ${a}°F in the morning. It got ${b} degrees warmer. What is the temperature now?`, a + b, { unit: '°F' }); },
  () => mc('Water freezes at what temperature in Celsius?', '0°C', ['32°C', '100°C', '10°C']),
])();
const capacity = (): Item => one([
  () => mc('Which holds more: a cup or a gallon?', 'gallon', ['cup']), () => mc('How many cups are in a pint?', '2', ['4', '8', '1']),
  () => mc('How many pints are in a quart?', '2', ['4', '3', '8']), () => mc('How many quarts are in a gallon?', '4', ['2', '8', '10']),
  () => mc('Which unit would you use to measure milk in a jug?', 'gallons', ['inches', 'pounds', 'miles']),
  () => mc('How many ounces are in a pound?', '16', ['12', '10', '100']),
])();
const multTen = (d: Day): Item => { const a = rnd(2, 99), p = one(d === 1 ? [10] : [10, 100, 1000]); return num(`${a} times ${p.toLocaleString('en-US')}`, a * p, { visual: big(`${a} × ${p}`) }); };
const linePlot = (): Item => { const vals = Array.from({ length: 4 }, () => rnd(1, 6)), labels = ['1 in', '2 in', '3 in', '4 in'], k = rnd(0, 3); return num(`The graph shows plant heights. How many plants were ${labels[k].replace(' in', ' inches')} tall?`, vals[k], { visual: { v: 'bars', labels, values: vals, title: 'Plant Heights' } }); };
const probability = (): Item => one([
  () => mc('A bag has 9 red marbles and 1 blue marble. Picking red is...', 'likely', ['unlikely', 'impossible', 'certain']),
  () => mc('The sun rising tomorrow is...', 'certain', ['impossible', 'unlikely', 'likely']),
  () => mc('Rolling a 7 on a regular six-sided die is...', 'impossible', ['likely', 'certain', 'unlikely']),
  () => { const r = rnd(1, 5), b = rnd(1, 5); return mc(`A bag has ${r} red and ${b} blue marbles. What is the chance of picking red?`, `${r}/${r + b}`, [`${b}/${r + b}`, `${r}/${b}`, `1/${r + b}`]); },
  () => mc('Flipping a coin, the chance of heads is...', '1/2', ['1/4', '1/3', '2/3']),
])();
const integers = (): Item => one([
  () => { const t = rnd(-10, 5); return mc(`It is ${t}°F. Which is colder?`, `${t - rnd(1, 6)}°F`, [`${t + rnd(1, 6)}°F`]); },
  () => { const a = rnd(-9, -1); return mc(`Which number is greater: ${a} or ${-a}?`, String(-a), [String(a)]); },
  () => { const a = rnd(2, 9); return num(`You are at ${a} on the number line. You move ${a + 3} spaces left. Where are you?`, -3, { visual: { v: 'numberline', from: -5, to: 10, step: 1, mark: a } }); },
])();
const stats = (): Item => { const vals = Array.from({ length: 5 }, () => rnd(1, 15)).sort((a, b) => a - b); return one([
  () => num(`What is the median of ${shuffle(vals).join(', ')}?`, vals[2], { why: 'Put them in order; the median is the middle number.' }),
  () => num(`What is the range of ${shuffle(vals).join(', ')}?`, vals[4] - vals[0], { why: 'Range is the biggest minus the smallest.' }),
  () => { const m = rnd(2, 9); const set = shuffle([m, m, ...pick([1, 3, 5, 7, 10, 11, 12, 13].filter(x => x !== m), 3)]); return num(`What is the mode of ${set.join(', ')}?`, m, { why: 'The mode is the number that shows up most.' }); },
])(); };
const divisibility = (): Item => { const by = one([2, 3, 5, 9, 10]), yes = Math.random() < 0.5; let n = rnd(20, 400); n = yes ? n - (n % by) : n % by === 0 ? n + 1 : n; return mc(`Is ${n} divisible by ${by}?`, n % by === 0 ? 'Yes' : 'No', [n % by === 0 ? 'No' : 'Yes']); };
const primeFact = (): Item => { const sets = [[2, 2, 3], [2, 3, 3], [2, 2, 5], [2, 3, 5], [3, 3, 5], [2, 2, 2, 3], [2, 5, 5], [2, 2, 7]]; const f = one(sets), n = f.reduce((a, b) => a * b, 1); return mc(`What is the prime factorization of ${n}?`, f.join(' × '), [[...f.slice(1), f[0] + 1].join(' × '), [n / f[0], f[0]].join(' × '), [1, n].join(' × ')]); };
const angleMeasure = (): Item => one([
  () => { const a = rnd(2, 17) * 10; return num(`Two angles make a straight line (180°). One is ${a}°. What is the other?`, 180 - a, { unit: '°' }); },
  () => { const a = rnd(20, 70), b = rnd(20, 70); return num(`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, 180 - a - b, { unit: '°' }); },
  () => { const a = rnd(1, 8) * 10; return num(`Two angles make a right angle (90°). One is ${a}°. What is the other?`, 90 - a, { unit: '°' }); },
])();
const areaTri = (): Item => { const b = rnd(2, 12) * 2, h = rnd(2, 10); return num(`A triangle has a base of ${b} inches and a height of ${h} inches. What is its area?`, (b * h) / 2, { unit: 'square inches', why: 'Area of a triangle is half of base times height.' }); };
const circleParts = (): Item => one([
  () => { const r = rnd(2, 12); return num(`A circle has a radius of ${r} cm. What is its diameter?`, 2 * r, { unit: 'cm' }); },
  () => mc('The distance around a circle is called the...', 'circumference', ['radius', 'diameter', 'area']),
  () => mc('A line from the center of a circle to its edge is the...', 'radius', ['diameter', 'chord', 'perimeter']),
])();
const metric = (): Item => one([
  () => { const m = rnd(2, 9); return num(`How many centimeters are in ${m} meters?`, m * 100, { unit: 'cm' }); },
  () => { const k = rnd(2, 9); return num(`How many meters are in ${k} kilometers?`, k * 1000, { unit: 'm' }); },
  () => { const l = rnd(2, 9); return num(`How many milliliters are in ${l} liters?`, l * 1000, { unit: 'mL' }); },
  () => { const g = rnd(2, 9); return num(`How many grams are in ${g} kilograms?`, g * 1000, { unit: 'g' }); },
])();
const decPow10 = (): Item => { const a = rnd(11, 999) / 100, p = one([10, 100, 1000]); return num(`${a} times ${p}`, +(a * p).toFixed(2), { visual: big(`${a} × ${p}`) }); };
const fracOfNum = (): Item => { const d = one([2, 3, 4, 5, 6, 8]), n = rnd(1, d - 1), k = rnd(2, 9); return num(`What is ${n}/${d} of ${d * k}?`, n * k, { visual: big(`${n}/${d} × ${d * k}`) }); };
const mixedAdd = (): Item => { const d = one([5, 6, 8, 10]), a = rnd(1, 4), b = rnd(1, 4), n1 = rnd(1, d - 2), n2 = rnd(1, d - 1 - n1); const ans = `${a + b} ${n1 + n2}/${d}`; return mc(`${a} ${n1}/${d} + ${b} ${n2}/${d} =`, ans, [`${a + b} ${n1 + n2}/${d * 2}`, `${a + b + 1} ${n1 + n2}/${d}`, `${a * b} ${n1 * n2}/${d}`], { visual: big(`${a} ${n1}/${d} + ${b} ${n2}/${d}`) }); };
const algebra = (d: Day): Item => one([
  () => { const x = rnd(1, 12), a = rnd(1, 20); return num(`Solve for n: n + ${a} = ${x + a}`, x, { visual: big(`n + ${a} = ${x + a}`) }); },
  () => { const x = rnd(2, 12), a = rnd(2, 9); return num(`Solve for n: ${a} × n = ${a * x}`, x, { visual: big(`${a}n = ${a * x}`) }); },
  () => { const x = rnd(2, 9), a = rnd(2, 5), b = rnd(1, 10); return d === 1 ? num(`What is 3 + n when n = ${x}?`, 3 + x) : num(`What is ${a}n + ${b} when n = ${x}?`, a * x + b, { visual: big(`${a}n + ${b}`) }); },
])();
const twoStep = (): Item => { const a = rnd(3, 9), b = rnd(3, 12), c = rnd(5, 40); return num(`${nm()} buys ${a} packs of stickers with ${b} in each pack, then gives away ${Math.min(c, a * b - 1)}. How many stickers are left?`, a * b - Math.min(c, a * b - 1)); };
const wordAddSub = (max: number) => (): Item => (Math.random() < 0.5 ? (() => { const a = rnd(1, max - 1), b = rnd(1, max - a); return num(addStory(a, b), a + b); })() : (() => { const a = rnd(2, max), b = rnd(1, a - 1); return num(subStory(a, b), a - b); })());
const wordMulDiv = (): Item => (Math.random() < 0.5 ? (() => { const a = rnd(2, 9), b = rnd(2, 9); return num(mulStory(a, b), a * b); })() : (() => { const g = rnd(2, 9), q = rnd(2, 9); return num(divStory(g * q, g), q); })());
const thousandPlace = (): Item => { const n = rnd(1000, 9999); return one([() => num('What number is this?', n, { visual: big(`${Math.floor(n / 1000)} thousands, ${Math.floor(n / 100) % 10} hundreds, ${Math.floor(n / 10) % 10} tens, ${n % 10} ones`) }), () => place4()])(); };
const fiveMin = time5;

/* ---------- the year, week by week ---------- */

/* ---------- scope-and-sequence additions ---------- */
// Writing numbers: trace on day 1, fade on day 2, write alone on day 3.
const writeNum = (lo: number, hi: number) => (d: Day): Item => { const n = rnd(lo, hi); return { k: 'write', text: String(n), mode: d === 1 ? 'trace' : d === 2 ? 'fade' : 'free', say: `Write the number ${n}.` }; };
const POS_PAIRS: [string, string][] = [['🐱', '📦'], ['🐦', '🌳'], ['⚽', '🪑'], ['🍎', '🧺'], ['🐶', '🏠'], ['⭐', '🌙'], ['🐟', '🪣']];
const position = (): Item => {
  const [a, b] = one(POS_PAIRS), where = one(['above', 'below', 'beside', 'inside', 'behind'] as const);
  return mc(`Where is the ${a}?`, `${where} the ${b}`, pick((['above', 'below', 'beside', 'inside', 'behind'] as const).filter(w => w !== where), 2).map(w => `${w} the ${b}`), { visual: { v: 'position', a, b, where } });
};
const SORT_SETS: { label: string; yes: string[]; no: string[] }[] = [
  { label: 'Animals', yes: ['🐶', '🐱', '🐮', '🐸', '🦁', '🐰'], no: ['🚗', '🍎', '⚽', '🌳', '🎈'] },
  { label: 'Fruit', yes: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐'], no: ['🥕', '🐟', '🧦', '🚌', '📘'] },
  { label: 'Red things', yes: ['🍎', '🍓', '🎈', '❤️', '🚒'], no: ['🍋', '🌳', '🐳', '🍇', '⭐'] },
  { label: 'Things that go', yes: ['🚗', '🚌', '🚂', '✈️', '🚲', '⛵'], no: ['🏠', '🌸', '🍪', '🛏️', '🪑'] },
];
const sortCount = (): Item => {
  const set = one(SORT_SETS), yes = pick(set.yes, rnd(2, 4)), no = pick(set.no, 3);
  return Math.random() < 0.5
    ? { k: 'hunt', say: `Sort them. Tap all the ${set.label.toLowerCase()}.`, label: set.label, cards: shuffle([...yes.map(e => ({ e, name: e, yes: true })), ...no.map(e => ({ e, name: e, yes: false }))]) }
    : mcNum(`How many ${set.label.toLowerCase()} are in this group?`, yes.length, { visual: { v: 'emoji', items: shuffle([...yes, ...no]) } }, 1);
};
const tall = (): Item => { const pairs: [string, string][] = [['🦒', '🐶'], ['🌳', '🌷'], ['🏢', '🏠'], ['🐘', '🐭'], ['🗼', '⛺']]; const [hi, lo] = one(pairs), ask = Math.random() < 0.5; return mc(`Which is ${ask ? 'taller' : 'shorter'}?`, ask ? hi : lo, [ask ? lo : hi], { visual: { v: 'emoji', items: shuffle([hi, lo]), size: 90 } }); };
const trueEq = (max: number) => (): Item => {
  const a = rnd(1, max - 2), b = rnd(1, max - a), sum = a + b;
  const c = rnd(0, sum), ok = Math.random() < 0.5, d = ok ? sum - c : sum - c + one([1, -1, 2]);
  return mc(`Is this true? ${a} + ${b} = ${c} + ${Math.max(0, d)}`, ok || sum === c + Math.max(0, d) ? 'True' : 'False', [ok || sum === c + Math.max(0, d) ? 'False' : 'True'], { visual: big(`${a} + ${b} = ${c} + ${Math.max(0, d)}`), why: 'The equal sign means both sides are the same amount.' });
};
const equalMissing = (max: number) => (): Item => { const a = rnd(1, max - 2), b = rnd(1, max - a), c = rnd(1, a + b - 1); return num(`${a} + ${b} = ${c} + ?`, a + b - c, { visual: big(`${a} + ${b} = ${c} + ?`), why: 'Both sides must be the same amount.' }); };
const turnAround = (): Item => { const a = rnd(2, 9), b = rnd(2, 9); return num(`${a} + ${b} = ${b} + ?`, a, { visual: big(`${a} + ${b} = ${b} + ?`), why: 'Turn-around facts: changing the order does not change the sum.' }); };
const lineJump = (max: number) => (): Item => {
  const start = rnd(0, max - 6), n = rnd(2, 5), back = Math.random() < 0.4 && start >= n;
  const from = Math.max(0, start - (back ? n : 0) - 1), to = Math.min(max, from + 12);
  const jumps = Array.from({ length: n }, (_, i) => (back ? start - i - 1 : start + i));
  return num(`Start at ${start}. Make ${n} jumps ${back ? 'back' : 'forward'}. Where do you land?`, back ? start - n : start + n, { visual: { v: 'numberline', from, to: Math.max(to, start + n + 1), step: 1, mark: start, jumps } });
};
const lineTens = (): Item => { const start = rnd(1, 5) * 10, n = rnd(1, 4); return num(`Start at ${start}. Jump forward ${n} tens. Where do you land?`, start + n * 10, { visual: { v: 'numberline', from: start - 10, to: start + 60, step: 10, mark: start, jumps: Array.from({ length: n }, (_, i) => start + i * 10) } }); };
const howMuchLonger = (): Item => { const a = rnd(4, 18), b = rnd(2, a - 1), u = one(['inches', 'centimeters']); return num(`A pencil is ${a} ${u} long. A crayon is ${b} ${u} long. How much longer is the pencil?`, a - b, { unit: u }); };
const estLen = (): Item => { const it = one([['a pencil', '7 inches', ['7 feet', '7 yards']], ['a door', '7 feet', ['7 inches', '70 feet']], ['a paper clip', '1 inch', ['1 foot', '1 yard']], ['a school bus', '40 feet', ['40 inches', '4 inches']], ['your hand', '5 inches', ['5 feet', '50 inches']]] as const); return mc(`Estimate: about how long is ${it[0]}?`, it[1], [...it[2]]); };
const propDist = (): Item => { const a = rnd(3, 9), b = rnd(6, 9), p1 = rnd(2, b - 2), p2 = b - p1; return num(`Break it apart: ${a} × ${b} = ${a} × ${p1} + ${a} × ?`, p2, { visual: big(`${a} × ${b} = ${a} × ${p1} + ${a} × ?`), why: `${b} is ${p1} + ${p2}, so ${a} × ${b} = ${a * p1} + ${a * p2} = ${a * b}.` }); };
const propComm = (): Item => { const a = rnd(2, 9), b = rnd(2, 9); return num(`${a} × ${b} = ${b} × ?`, a, { visual: big(`${a} × ${b} = ${b} × ?`), why: 'Changing the order of factors does not change the product.' }); };
const propAssoc = (): Item => { const a = rnd(2, 5), b = rnd(2, 5), c = rnd(2, 5); return num(`(${a} × ${b}) × ${c} = ${a} × (${b} × ?)`, c, { visual: big(`(${a} × ${b}) × ${c} = ${a} × (${b} × ?)`), why: 'You can group factors either way.' }); };
const patternRule = (big1: boolean) => (): Item => {
  const start = rnd(1, big1 ? 20 : 9), step = rnd(2, big1 ? 12 : 5), mul = big1 && Math.random() < 0.3;
  const seq = Array.from({ length: 5 }, (_, i) => (mul ? start * 2 ** i : start + step * i));
  if (Math.random() < 0.5) return num(`What comes next? ${seq.slice(0, 4).join(', ')}, ...`, seq[4], { visual: big(seq.slice(0, 4).join(', ') + ', ?') });
  const rule = mul ? 'times 2' : `add ${step}`;
  return mc(`What is the rule? ${seq.slice(0, 4).join(', ')}`, rule, mul ? [`add ${start}`, 'add 2'] : [`add ${step + 1}`, `times ${step}`, `subtract ${step}`].filter(x => x !== rule).slice(0, 2), { visual: big(seq.slice(0, 4).join(', ')) });
};
const fracLine = (): Item => {
  const den = one([2, 3, 4, 6, 8]), k = rnd(1, den - 1);
  const labels = Array.from({ length: den + 1 }, (_, i) => (i === 0 ? '0' : i === den ? '1' : i === k ? '?' : ''));
  return mc(`The line from 0 to 1 is cut into ${den} equal parts. What fraction is at the dot?`, `${k}/${den}`, [`${den - k === k ? k + 1 : den - k}/${den}`, `1/${k + 1 === den ? den + 1 : k + 1}`, `${k}/${den + 1}`], { visual: { v: 'numberline', from: 0, to: den, step: 1, mark: k, labels } });
};
const QUADS: [string, string, string][] = [['square', 'square', '4 equal sides and 4 square corners'], ['rectangle', 'rectangle', '4 square corners, opposite sides equal'], ['rhombus', 'rhombus', '4 equal sides, slanted'], ['trapezoid', 'trapezoid', 'exactly one pair of parallel sides'], ['parallelogram', 'parallelogram', 'two pairs of parallel sides'], ['kite', 'kite', 'two pairs of equal sides next to each other']];
const quad = (): Item => { const [sh, name, why] = one(QUADS); return Math.random() < 0.6 ? mc('What kind of quadrilateral is this?', name, pick(QUADS.filter(q => q[1] !== name).map(q => q[1]), 2), { visual: { v: 'shape', shape: sh }, why }) : mc(`Which shape has ${why}?`, name, pick(QUADS.filter(q => q[1] !== name).map(q => q[1]), 2)); };
const quadFacts = (): Item => one([
  () => mc('Is every square a rectangle?', 'Yes', ['No'], { why: 'A square has 4 square corners, so it is a special rectangle.' }),
  () => mc('Is every rectangle a square?', 'No', ['Yes'], { why: 'A rectangle\'s sides are not always all equal.' }),
  () => mc('How many sides does every quadrilateral have?', '4', ['3', '5', '6']),
  () => mc('Is a square also a rhombus?', 'Yes', ['No'], { why: 'A square has 4 equal sides, like every rhombus.' }),
])();
const timesAsMany = (): Item => { const a = rnd(2, 9), k = rnd(2, 6), n = nm(); return Math.random() < 0.5 ? num(`${n} has ${a} stickers. Her brother has ${k} times as many. How many does her brother have?`, a * k) : num(`${a * k} is ${k} times as many as what number?`, a, { visual: big(`${a * k} = ${k} × ?`) }); };
const SYM: [string, boolean][] = [['heart|v', true], ['square|d', true], ['rectangle|h', true], ['triangle|v', true], ['parallelogram|v', false], ['trapezoid|v', true], ['star|v', true], ['circle|d', true], ['kite|v', true], ['parallelogram|h', false], ['rectangle|d', false], ['heart|h', false]];
const symmetry = (): Item => { const [sh, ok] = one(SYM); return mc('Is the dashed line a line of symmetry? (Would the two halves match if you folded it?)', ok ? 'Yes' : 'No', [ok ? 'No' : 'Yes'], { visual: { v: 'shape', shape: sh } }); };
const symCount = (): Item => one([() => mc('How many lines of symmetry does a square have?', '4', ['2', '1', '0']), () => mc('How many lines of symmetry does a rectangle (not a square) have?', '2', ['4', '1', '0']), () => mc('How many lines of symmetry does a circle have?', 'too many to count', ['1', '2', '4']), () => mc('Which letter has a line of symmetry down the middle?', 'A', ['F', 'G', 'J'])])();
const divFrac = (): Item => one([
  () => { const w = rnd(2, 6), d = one([2, 3, 4, 5]); return num(`${w} ÷ 1/${d} = ?`, w * d, { visual: big(`${w} ÷ 1/${d}`), why: `There are ${d} pieces of size 1/${d} in each whole, so ${w} wholes make ${w * d}.` }); },
  () => { const d = one([2, 3, 4]), w = rnd(2, 4); return mc(`1/${d} ÷ ${w} = ?`, `1/${d * w}`, [`${w}/${d}`, `1/${d + w}`, `${d}/${w}`], { visual: big(`1/${d} ÷ ${w}`), why: `Sharing 1/${d} among ${w} gives each 1/${d * w}.` }); },
  () => { const d = one([2, 3, 4]), w = rnd(2, 5); return num(`${w} pans of brownies are cut into 1/${d}-pan pieces. How many pieces?`, w * d); },
  () => { const d = one([2, 4]), k = rnd(2, 4); return mc(`${k} friends share 1/${d} of a pizza equally. What fraction does each get?`, `1/${d * k}`, [`${k}/${d}`, `1/${d + k}`, `${d}/${k}`]); },
])();

const W = genWeek;
const K_WEEKS: Week[] = [
  W('Counting to 5', () => countIt(5)), { ...W('Counting to 10', () => countIt(10)), tags: ['writing numbers'], make: (d: Day) => d === 3 ? [...Array.from({ length: 5 }, () => writeNum(0, 10)(1)), ...Array.from({ length: 3 }, () => countIt(10))] : mix(4 + d * 2, d, () => countIt(10)) }, W('Ten frames', () => tenFrame(10), () => countIt(10)),
  W('One more, one less', oneMoreLess(10), () => countIt(10)), W('Before and after', () => nextNum(10), () => before(10)), W('Bigger, smaller, longer, taller', () => whichMore(10), longer, tall),
  W('Circles, squares, triangles', shape2d, shapeHunt), W('Patterns', pattern), W('First, second, third', ordinal),
  W('Counting to 20', () => countIt(20)), { ...W('Numbers 11 to 20', () => nextNum(20), () => before(20), oneMoreLess(20)), tags: ['writing numbers'], make: (d: Day) => d === 3 ? [...Array.from({ length: 4 }, () => writeNum(11, 20)(2)), ...mix(4, d, () => nextNum(20), oneMoreLess(20))] : mix(4 + d * 2, d, () => nextNum(20), () => before(20), oneMoreLess(20)) }, W('Comparing to 20', () => whichMore(20), () => compareSign(20)),
  W('Above, below, beside', position), W('Adding to 5', () => addPics(5)), W('Taking away from 5', () => subPics(5)),
  W('Making 10', make10, () => tenFrame(10)), W('Adding to 10', () => addPics(10)), W('Taking away from 10', () => subPics(10)),
  W('Adding and taking away', () => addPics(10), () => subPics(10)), W('Story problems', wordAddSub(10)), W('Doubles', d => doubles(d)),
  W('Penny, nickel, dime', () => coinName(['p', 'n', 'd'])), W('Counting coins', () => coinCount(['p', 'n'], rnd(2, 4))), W('Time to the hour', hour),
  W('Days and months', dayWeek, monthQ), W('Heavier and lighter', weigh, longer), W('Solid shapes', shape3d),
  W('Halves', half), W('Count by 10s', () => countBy(10, 100)), W('Count by 5s', () => countBy(5, 50)),
  W('Sorting and counting', sortCount, () => countBy(2, 20)), W('Counting back', countBack(20)), W('Numbers to 100', () => nextNum(100), () => countBy(10, 100)),
  W('Greater than, less than', () => compareSign(20)), W('Tally marks', tally, () => countIt(15)), W('Kindergarten review', writeNum(0, 20), () => countIt(20), () => addPics(10), () => subPics(10), shape2d, hour, () => coinName(['p', 'n', 'd'])),
];
const G1_WEEKS: Week[] = [
  W('Numbers to 120', () => nextNum(120), oneMoreLess(120), () => countBy(10, 120)), W('Adding to 6', () => fact('+', 6), () => addPics(6)), W('Subtracting from 6', () => fact('-', 6), () => subPics(6)),
  W('Adding to 10', () => fact('+', 10)), W('Subtracting from 10', () => fact('-', 10)), W('Fact families to 10', () => fact(one(['+', '-']), 10), () => missingAddend(10)),
  W('Story problems to 10', wordAddSub(10)), W('Odd and even', () => oddEven(30), sortHunt), W('Doubles and doubles plus one', d => doubles(d), () => fact('+', 12)),
  W('Tens and ones', () => placeTens(99)), W('Which place?', () => tensDigit(99), () => placeTens(99)), W('Ten more, ten less', tenMoreLess),
  W('Compare to 100', () => compareSign(100)), W('Number words', numberWord), W('Adding to 14', () => fact('+', 14)),
  W('Subtracting from 14', () => fact('-', 14)), W('Adding to 18', () => fact('+', 18)), W('Subtracting from 18', () => fact('-', 18)),
  W('Missing numbers', () => missingAddend(18)), W('Story problems to 18', wordAddSub(18)), W('Count by 2s, 5s, 10s', () => countBy(2, 40), () => countBy(5, 60), () => countBy(10, 100)),
  W('Adding two-digit numbers', () => twoDigitAdd(false)), W('Subtracting two-digit numbers', () => twoDigitAdd(false, '-')), W('Coins', () => coinName(['p', 'n', 'd', 'q'])),
  W('Counting money', () => coinCount(['p', 'n', 'd'], rnd(2, 5))), W('Time to the hour and half hour', halfHour), W('Calendar', dayWeek, monthQ),
  W('Inches', measureIn, longer), W('Fractions: halves and fourths', () => fractionName([2, 4])), W('Fractions: thirds', () => fractionName([2, 3, 4])),
  W('Graphs', graphRead, tally), W('Shapes', shape2d, shape3d), W('Ordinal numbers', ordinal),
  W('Turn-around facts', turnAround, () => fact('+', 18), pattern), W('The equal sign: true or false', trueEq(14), equalMissing(14), () => fact(one(['+', '-']), 18)), W('1st grade review', () => fact('+', 18), () => fact('-', 18), () => placeTens(99), () => twoDigitAdd(false), halfHour, () => coinCount(['p', 'n', 'd', 'q'], 3)),
];
const G2_WEEKS: Week[] = [
  W('Fact review: adding', () => fact('+', 18)), W('Fact review: subtracting', () => fact('-', 18)), W('Fact families', () => fact(one(['+', '-']), 18), () => missingAddend(18)),
  W('Odd and even', () => oddEven(100), sortHunt), W('Hundreds, tens, ones', place3), W('Expanded form', expanded(3), place3),
  W('Compare to 1,000', () => compareSign(999)), W('Ten more, ten less', tenMoreLess, () => countBy(10, 1000)), W('Story problems', wordAddSub(20)),
  W('Adding with regrouping', () => twoDigitAdd(true)), W('More regrouping in adding', () => twoDigitAdd(one([true, false]))), W('Subtracting with regrouping', () => twoDigitAdd(true, '-')),
  W('More regrouping in subtracting', () => twoDigitAdd(one([true, false]), '-')), W('Adding three numbers', () => { const a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9); return num(`${a} + ${b} + ${c}`, a + b + c, { visual: big(`${a} + ${b} + ${c}`) }); }), W('Rounding to tens', round10, estimate),
  W('Three-digit adding', () => add3('+')), W('Three-digit subtracting', () => add3('-')), W('Two-step story problems', wordAddSub(50), () => { const a = rnd(10, 40), b = rnd(5, 20), c = rnd(1, 10); return num(`${nm()} had ${a} cards, got ${b} more, then gave away ${c}. How many now?`, a + b - c); }),
  W('Counting money', moneyTotal), W('Money story problems', change, moneyTotal), W('Time to 5 minutes', fiveMin),
  W('A.M. and P.M.', fiveMin, () => mc('Breakfast is usually eaten in the...', 'A.M.', ['P.M.'])), W('Inches and feet', measureIn, unitConv), W('Centimeters', () => { const len = rnd(3, 18); return num('How many centimeters long is the bar?', len, { visual: { v: 'ruler', length: len, unit: 'cm' }, unit: 'cm' }); }),
  W('Groups of 2, 5, 10', () => mulIntro([2, 5, 10])), W('Groups of 3 and 4', () => mulIntro([3, 4])), W('Arrays', () => mulIntro([2, 3, 4, 5])),
  W('Sharing equally', () => { const g = rnd(2, 5), q = rnd(2, 6); return num(divStory(g * q, g), q, { visual: { v: 'array', rows: g, cols: q } }); }), W('Fractions', () => fractionName([2, 3, 4, 6, 8])), W('Graphs', graphRead, tally),
  W('Shapes and sides', shape2d, perimShape), W('Liquid measure', capacity), W('Temperature', temp),
  W('Estimating length: how much longer?', howMuchLonger, estLen, measureIn), W('Number lines', lineJump(40), lineTens, () => fact(one(['+', '-']), 18)), W('2nd grade review', place3, () => add3('+'), () => add3('-'), moneyTotal, fiveMin, () => fractionName([2, 3, 4, 6, 8])),
];
const G3_WEEKS: Week[] = [
  W('Place value to thousands', thousandPlace), W('Place value to 99,999', place4, expanded(5)), W('Rounding', round100, estimate),
  W('Adding big numbers', () => add3('+', 4)), W('Subtracting big numbers', () => add3('-', 4)), W('Adding and subtracting stories', wordAddSub(500), twoStep),
  W('What multiplication means', () => mulIntro([2, 3, 4, 5])), W('Times 0, 1, 2', () => mulFact([0, 1, 2])), W('Times 5 and 10', () => mulFact([5, 10])),
  W('Times 3', () => mulFact([3])), W('Times 4', () => mulFact([4])), W('Times 6', () => mulFact([6])),
  W('Times 7', () => mulFact([7])), W('Times 8', () => mulFact([8])), W('Times 9', () => mulFact([9])),
  W('Times 11, 12 and all the times tables', () => mulFact([11, 12]), () => mulFact([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])), W('What division means', () => divFact([2, 5, 10])),
  W('Divide by 2, 3, 4', () => divFact([2, 3, 4])), W('Divide by 6, 7, 8, 9', () => divFact([6, 7, 8, 9])), W('Properties of multiplication', propComm, propAssoc, propDist),
  W('Multiply and divide stories', wordMulDiv), W('Fractions', () => fractionName([2, 3, 4, 5, 6, 8])), W('Comparing fractions', fracCompare),
  W('Equal fractions', equivFrac), W('Time to the minute', timeMin), W('Elapsed time', elapsed),
  W('Fractions on a number line', fracLine, () => fractionName([2, 3, 4, 6, 8])), W('Area', areaPerim), W('Perimeter', perimShape, areaPerim),
  W('Measurement units', unitConv), W('Liquid and weight', capacity), W('Graphs and line plots', graphRead, linePlot),
  W('Quadrilaterals', quad, quadFacts), W('Making change and Roman numerals', change, moneyTotal, () => roman(100)), W('Two-step problems and patterns', patternRule(false), twoStep, wordMulDiv), W('3rd grade review', place4, () => mulFact([3, 4, 6, 7, 8, 9]), () => divFact([3, 4, 6, 7, 8, 9]), fracCompare, elapsed, areaPerim),
];
const G4_WEEKS: Week[] = [
  W('Place value to millions', () => { const n = rnd(100000, 9999999), P = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'], k = rnd(0, String(n).length - 1); return num(`What digit is in the ${P[k]} place of ${n.toLocaleString('en-US')}?`, Math.floor(n / 10 ** k) % 10, { visual: big(n.toLocaleString('en-US')) }); }), W('Rounding big numbers', round100), W('Adding and subtracting', () => add3(one(['+', '-']), 5)),
  W('Times as many', timesAsMany, () => mulFact([3, 4, 6, 7, 8, 9, 11, 12])), W('Multiplying by 10, 100, 1,000', d => multTen(d)), W('2-digit times 1-digit', () => multiMul(2, 1)),
  W('3-digit times 1-digit', () => multiMul(3, 1)), W('4-digit times 1-digit', () => multiMul(4, 1)), W('2-digit times 2-digit', () => multiMul(2, 2)),
  W('Multiplication stories', () => { const a = rnd(12, 48), b = rnd(3, 9); return num(mulStory(a, b), a * b); }, twoStep), W('Long division', () => longDiv(1, false)), W('Remainders', () => longDiv(1, true)),
  W('Division stories', () => { const a = rnd(12, 48), b = rnd(3, 9); return num(divStory(a * b, b), a); }), W('Factors and multiples', factors), W('Prime and composite', factors, divisibility),
  W('Order of operations', orderOps), W('Equivalent fractions', equivFrac, simplify), W('Comparing fractions', fracCompare),
  W('Adding fractions', () => fracAddLike('+')), W('Subtracting fractions', () => fracAddLike('-')), W('Mixed numbers', mixed),
  W('Fraction of a number', fracOfNum), W('Tenths and hundredths', decimals), W('Comparing decimals', decimals),
  W('Adding decimals', decOps, decimals), W('Money and decimals', change, decimals), W('Angles', geometry4, angleMeasure),
  W('Lines and shapes', geometry4), W('Area and perimeter', areaPerim, perimShape), W('Measurement', unitConv, capacity),
  W('Metric measurement', metric), W('Averages', avg), W('Graphs and line plots', linePlot, graphRead),
  W('Line symmetry', symmetry, symCount), W('Patterns and problem solving', patternRule(true), twoStep, wordMulDiv, () => roman(1000)), W('4th grade review', () => multiMul(2, 2), () => longDiv(1, true), fracAddLike.bind(null, '+'), decimals, geometry4, avg),
];
const G5_WEEKS: Week[] = [
  W('Place value and powers of 10', d => multTen(d), expanded(6)), W('Multiplying big numbers', () => multiMul(3, 2)), W('Dividing by 1-digit numbers', () => longDiv(1, one([true, false]))),
  W('Dividing by 2-digit numbers', longDiv2), W('Order of operations', orderOps), W('Exponents', expo),
  W('Divisibility rules', divisibility), W('Prime factorization', primeFact, factors), W('GCF and LCM', gcfLcm),
  W('Simplest form', simplify), W('Equivalent fractions', equivFrac, simplify), W('Adding unlike fractions', () => fracUnlike('+')),
  W('Subtracting unlike fractions', () => fracUnlike('-')), W('Mixed numbers', mixed, mixedAdd), W('Multiplying fractions', fracMul, fracOfNum),
  W('Fraction story problems', fracOfNum, () => fracUnlike('+')), W('Decimal place value', decimals, () => { const n = rnd(1, 999) / 1000; return mc(`Which is ${n} in words?`, `${Math.round(n * 1000)} thousandths`, [`${Math.round(n * 1000)} hundredths`, `${Math.round(n * 1000)} tenths`, `${Math.round(n * 1000)} ones`]); }), W('Decimal operations', decOps),
  W('Multiplying decimals by 10, 100, 1,000', decPow10), W('Rounding decimals', decOps), W('Percents', percent),
  W('Ratios', ratio), W('Metric conversions', metric), W('Customary conversions', unitConv, capacity),
  W('Expressions and equations', d => algebra(d)), W('Integers', integers), W('Coordinate grid', coord),
  W('Angles and triangles', angleMeasure, geometry4), W('Area of triangles', areaTri, areaPerim), W('Circles', circleParts),
  W('Volume', volume), W('Mean, median, mode, range', stats, avg), W('Probability', probability),
  W('Multi-step problems', twoStep, () => { const p = one([10, 20, 25, 50]), c = rnd(2, 20) * 4; return num(`A shirt costs $${c}. It is ${p}% off. How many dollars do you save?`, (c * p) / 100); }), W('Dividing with fractions', divFrac, () => mulFact([6, 7, 8, 9, 12])), W('5th grade review', () => multiMul(3, 2), longDiv2, () => fracUnlike('+'), fracMul, percent, volume),
];

export const MATH_WEEKS: Record<Grade, Week[]> = { 0: K_WEEKS, 1: G1_WEEKS, 2: G2_WEEKS, 3: G3_WEEKS, 4: G4_WEEKS, 5: G5_WEEKS };
export const mathCourse = (g: Grade): Course => yearCourse('math', g, 'Math', `m${g}`, MATH_WEEKS[g]);
