// Math, kindergarten through 5th grade. The order follows the usual Christian-school scope
// and sequence (number sense and facts early, then place value, regrouping, the four operations,
// fractions and decimals), and every problem is made fresh each time a level is played.
import { Course, Grade, Item, Level, Unit, Visual, mc, mcNum, one, pick, rnd, shuffle } from '../core/types';

const N = (n: number) => String(n);
const many = (n: number, f: (i: number) => Item): Item[] => Array.from({ length: n }, (_, i) => f(i));
const L = (id: string, title: string, make: () => Item[]): Level => ({ id, title, make });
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
    `There were ${a} children at Sunday school. Then ${b} more came. How many children are there now?`,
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
    `The class made ${a} cards for the nursing home. They have handed out ${b}. How many are left to give?`,
  ]);
}
function mulStory(a: number, b: number): string {
  const n = nm();
  return one([
    `There are ${a} tables at the church picnic. Each table has ${b} chairs. How many chairs are there?`,
    `${n} has ${a} bags with ${b} marbles in each bag. How many marbles does ${n} have?`,
    `A missionary packed ${a} boxes with ${b} Bibles in each box. How many Bibles did she pack?`,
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

const K_MATH: Unit[] = [
  { id: 'k-num', title: 'Numbers and Counting', levels: [
    L('mk1', 'Count to 5', () => many(8, () => countIt(5))),
    L('mk2', 'Count to 10', () => many(8, () => countIt(10))),
    L('mk3', 'Ten frames', () => many(8, () => tenFrame(10))),
    L('mk4', 'Before and after', () => shuffle([...many(4, () => nextNum(10)), ...many(4, () => before(10))])),
    L('mk5', 'Bigger number', () => many(8, () => whichMore(10))),
    L('mk6', 'Count to 20', () => many(8, () => countIt(20))),
    L('mk7', 'Numbers to 20', () => shuffle([...many(3, () => nextNum(20)), ...many(3, () => before(20)), ...many(2, () => whichMore(20))])),
    L('mk8', 'Count by 10s to 100', () => many(8, () => countBy(10, 100))),
  ] },
  { id: 'k-shape', title: 'Shapes and Patterns', levels: [
    L('mk9', 'Shapes', () => many(8, shape2d)),
    L('mk10', 'Patterns', () => many(8, pattern)),
    L('mk11', 'First, second, third', () => many(8, ordinal)),
  ] },
  { id: 'k-add', title: 'Adding and Taking Away', levels: [
    L('mk12', 'Adding to 5', () => many(8, () => addPics(5))),
    L('mk13', 'Taking away from 5', () => many(8, () => subPics(5))),
    L('mk14', 'Adding to 10', () => many(8, () => addPics(10))),
    L('mk15', 'Taking away from 10', () => many(8, () => subPics(10))),
    L('mk16', 'Adding and taking away', () => shuffle([...many(4, () => addPics(10)), ...many(4, () => subPics(10))])),
  ] },
  { id: 'k-world', title: 'Money, Time and More', levels: [
    L('mk17', 'Penny, nickel, dime', () => many(8, () => coinName(['p', 'n', 'd']))),
    L('mk18', 'Time to the hour', () => many(8, hour)),
    L('mk19', 'Halves', () => many(8, half)),
    L('mk20', 'Count by 5s', () => many(8, () => countBy(5, 50))),
    L('mk21', 'Greater than, less than', () => many(8, () => compareSign(20))),
    L('mk22', 'Kindergarten review', () => shuffle([countIt(20), addPics(10), subPics(10), shape2d(), pattern(), hour(), coinName(['p', 'n', 'd']), compareSign(20), countBy(10, 100)])),
  ] },
];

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

const G1_MATH: Unit[] = [
  { id: 'g1-facts', title: 'Addition and Subtraction Facts', levels: [
    L('m1a', 'Adding to 10', () => many(10, () => fact('+', 10))),
    L('m1b', 'Subtracting from 10', () => many(10, () => fact('-', 10))),
    L('m1c', 'Missing numbers', () => many(8, () => missingAddend(10))),
    L('m1d', 'Adding to 18', () => many(10, () => fact('+', 18))),
    L('m1e', 'Subtracting from 18', () => many(10, () => fact('-', 18))),
    L('m1f', 'Fact families mix', () => many(12, () => fact(one(['+', '-']), 18))),
    L('m1g', 'Story problems', () => many(6, () => fact(one(['+', '-']), 12, true))),
  ] },
  { id: 'g1-place', title: 'Place Value', levels: [
    L('m1h', 'Tens and ones', () => many(8, () => placeTens(99))),
    L('m1i', 'Which place?', () => many(8, () => tensDigit(99))),
    L('m1j', 'Count by 2s, 5s, 10s', () => shuffle([...many(3, () => countBy(2, 30)), ...many(3, () => countBy(5, 60)), ...many(3, () => countBy(10, 100))])),
    L('m1k', 'Odd and even', () => many(8, () => oddEven(30))),
    L('m1l', 'Compare numbers', () => many(8, () => compareSign(100))),
    L('m1m', 'Number words', () => many(8, numberWord)),
  ] },
  { id: 'g1-two', title: 'Two-Digit Numbers', levels: [
    L('m1n', 'Add two-digit numbers', () => many(8, () => twoDigitAdd(false))),
    L('m1o', 'Subtract two-digit numbers', () => many(8, () => twoDigitAdd(false, '-'))),
  ] },
  { id: 'g1-world', title: 'Money, Time, Measuring', levels: [
    L('m1p', 'Coins', () => many(8, () => coinName(['p', 'n', 'd', 'q']))),
    L('m1q', 'Counting coins', () => many(8, () => coinCount(['p', 'n', 'd'], rnd(2, 4)))),
    L('m1r', 'Time to the half hour', () => many(8, halfHour)),
    L('m1s', 'Inches', () => many(8, measureIn)),
    L('m1t', 'Fractions: halves, thirds, fourths', () => many(8, () => fractionName([2, 3, 4]))),
    L('m1u', 'Graphs', () => many(6, graphRead)),
    L('m1v', '1st grade review', () => shuffle([fact('+', 18), fact('-', 18), fact('+', 12, true), placeTens(99), oddEven(40), compareSign(100), twoDigitAdd(false), coinCount(['p', 'n', 'd', 'q'], 3), halfHour(), fractionName([2, 3, 4]), graphRead()])),
  ] },
];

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

const G2_MATH: Unit[] = [
  { id: 'g2-review', title: 'Facts and Place Value', levels: [
    L('m2a', 'Fact review', () => many(12, () => fact(one(['+', '-']), 18))),
    L('m2b', 'Hundreds, tens, ones', () => many(8, place3)),
    L('m2c', 'Compare to 1,000', () => many(8, () => compareSign(999))),
    L('m2d', 'Round to tens', () => many(8, round10)),
  ] },
  { id: 'g2-regroup', title: 'Regrouping', levels: [
    L('m2e', 'Adding with regrouping', () => many(8, () => twoDigitAdd(true))),
    L('m2f', 'Subtracting with regrouping', () => many(8, () => twoDigitAdd(true, '-'))),
    L('m2g', 'Three-digit adding', () => many(8, () => add3('+'))),
    L('m2h', 'Three-digit subtracting', () => many(8, () => add3('-'))),
    L('m2i', 'Story problems', () => many(8, evenOddSum)),
  ] },
  { id: 'g2-mult', title: 'Starting Multiplication', levels: [
    L('m2j', 'Groups of 2, 5, 10', () => many(8, () => mulIntro([2, 5, 10]))),
    L('m2k', 'Groups of 3 and 4', () => many(8, () => mulIntro([3, 4]))),
    L('m2l', 'Count by 3s and 4s', () => shuffle([...many(4, () => countBy(3, 36)), ...many(4, () => countBy(4, 48))])),
  ] },
  { id: 'g2-world', title: 'Money, Time, Measuring', levels: [
    L('m2m', 'Counting money', () => many(8, moneyTotal)),
    L('m2n', 'Time to 5 minutes', () => many(8, time5)),
    L('m2o', 'Fractions', () => many(8, () => fractionName([2, 3, 4, 6, 8]))),
    L('m2p', 'Measuring', () => shuffle([...many(4, measureIn), ...many(4, () => { const len = rnd(3, 18); return num('How many centimeters long is the bar?', len, { visual: { v: 'ruler', length: len, unit: 'cm' }, unit: 'cm' }); })])),
    L('m2q', 'Graphs', () => many(6, graphRead)),
    L('m2r', '2nd grade review', () => shuffle([place3(), add3('+'), add3('-'), twoDigitAdd(true), mulIntro([2, 5, 10]), moneyTotal(), time5(), round10(), fractionName([2, 3, 4, 6, 8]), graphRead()])),
  ] },
];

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

const G3_MATH: Unit[] = [
  { id: 'g3-place', title: 'Place Value and Rounding', levels: [
    L('m3a', 'Place value to 99,999', () => many(8, place4)),
    L('m3b', 'Rounding', () => many(8, round100)),
    L('m3c', 'Adding and subtracting big numbers', () => many(8, () => add3(one(['+', '-']), 4))),
  ] },
  { id: 'g3-mult', title: 'Multiplication Facts', levels: [
    L('m3d', 'Times 0, 1, 2', () => many(12, () => mulFact([0, 1, 2]))),
    L('m3e', 'Times 5 and 10', () => many(12, () => mulFact([5, 10]))),
    L('m3f', 'Times 3 and 4', () => many(12, () => mulFact([3, 4]))),
    L('m3g', 'Times 6 and 7', () => many(12, () => mulFact([6, 7]))),
    L('m3h', 'Times 8 and 9', () => many(12, () => mulFact([8, 9]))),
    L('m3i', 'Times 11 and 12', () => many(12, () => mulFact([11, 12]))),
    L('m3j', 'All the times tables', () => many(15, () => mulFact([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]))),
  ] },
  { id: 'g3-div', title: 'Division Facts', levels: [
    L('m3k', 'Divide by 2, 5, 10', () => many(12, () => divFact([2, 5, 10]))),
    L('m3l', 'Divide by 3, 4, 6', () => many(12, () => divFact([3, 4, 6]))),
    L('m3m', 'Divide by 7, 8, 9', () => many(12, () => divFact([7, 8, 9]))),
    L('m3n', 'Multiply and divide stories', () => many(8, () => { if (Math.random() < 0.5) { const a = rnd(2, 9), b = rnd(2, 9); return num(mulStory(a, b), a * b); } const g = rnd(2, 9), q = rnd(2, 9); return num(divStory(g * q, g), q); })),
  ] },
  { id: 'g3-frac', title: 'Fractions', levels: [
    L('m3o', 'Name the fraction', () => many(8, () => fractionName([2, 3, 4, 5, 6, 8]))),
    L('m3p', 'Compare fractions', () => many(8, fracCompare)),
    L('m3q', 'Equal fractions', () => many(8, equivFrac)),
  ] },
  { id: 'g3-world', title: 'Time, Money, Measurement', levels: [
    L('m3r', 'Time to the minute', () => many(8, timeMin)),
    L('m3s', 'Elapsed time', () => many(8, elapsed)),
    L('m3t', 'Making change', () => many(8, change)),
    L('m3u', 'Area and perimeter', () => many(8, areaPerim)),
    L('m3v', 'Measurement units', () => many(8, unitConv)),
    L('m3w', 'Roman numerals to 100', () => many(8, () => roman(100))),
    L('m3x', '3rd grade review', () => shuffle([place4(), round100(), add3('+', 4), mulFact([3, 4, 6, 7, 8, 9]), mulFact([6, 7, 8, 9, 12]), divFact([3, 4, 6, 7, 8, 9]), fracCompare(), equivFrac(), elapsed(), change(), areaPerim(), roman(100)])),
  ] },
];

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
  () => { const a = rnd(1, 99) / 10, b = rnd(1, 99) / 10; return mc(`Which is greater: ${a} or ${b}?`, String(Math.max(a, b)), [String(Math.min(a, b))]); },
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

const G4_MATH: Unit[] = [
  { id: 'g4-big', title: 'Big Numbers', levels: [
    L('m4a', 'Place value to millions', () => many(8, () => { const n = rnd(100000, 9999999), P = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'], k = rnd(0, String(n).length - 1); return num(`What digit is in the ${P[k]} place of ${n.toLocaleString('en-US')}?`, Math.floor(n / 10 ** k) % 10, { visual: big(n.toLocaleString('en-US')) }); })),
    L('m4b', 'Adding and subtracting', () => many(8, () => add3(one(['+', '-']), 5))),
    L('m4c', 'Fact speed check', () => many(16, () => one([() => mulFact([3, 4, 6, 7, 8, 9, 11, 12]), () => divFact([3, 4, 6, 7, 8, 9])])())),
  ] },
  { id: 'g4-mul', title: 'Multiplying and Dividing', levels: [
    L('m4d', '2-digit times 1-digit', () => many(8, () => multiMul(2, 1))),
    L('m4e', '3-digit times 1-digit', () => many(8, () => multiMul(3, 1))),
    L('m4f', '2-digit times 2-digit', () => many(8, () => multiMul(2, 2))),
    L('m4g', 'Long division', () => many(8, () => longDiv(1, false))),
    L('m4h', 'Remainders', () => many(8, () => longDiv(1, true))),
    L('m4i', 'Factors, multiples, primes', () => many(8, factors)),
    L('m4j', 'Word problems', () => many(8, () => { const a = rnd(12, 48), b = rnd(3, 9); return Math.random() < 0.5 ? num(mulStory(a, b), a * b) : num(divStory(a * b, b), a); })),
  ] },
  { id: 'g4-frac', title: 'Fractions and Decimals', levels: [
    L('m4k', 'Adding fractions', () => many(8, () => fracAddLike('+'))),
    L('m4l', 'Subtracting fractions', () => many(8, () => fracAddLike('-'))),
    L('m4m', 'Mixed numbers', () => many(8, mixed)),
    L('m4n', 'Decimals', () => many(8, decimals)),
  ] },
  { id: 'g4-geo', title: 'Geometry and Measurement', levels: [
    L('m4o', 'Angles, lines, shapes', () => many(8, geometry4)),
    L('m4p', 'Area and perimeter', () => many(8, areaPerim)),
    L('m4q', 'Measurement', () => many(8, unitConv)),
    L('m4r', 'Averages', () => many(6, avg)),
    L('m4s', 'Roman numerals to 1,000', () => many(8, () => roman(1000))),
    L('m4t', '4th grade review', () => shuffle([multiMul(2, 2), multiMul(3, 1), longDiv(1, false), longDiv(1, true), factors(), fracAddLike('+'), mixed(), decimals(), geometry4(), areaPerim(), avg(), roman(1000)])),
  ] },
];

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
const fracMul = (): Item => { const a = rnd(1, 5), b = rnd(2, 6), c = rnd(1, 5), d = rnd(2, 6); return mc(`${a}/${b} times ${c}/${d} =`, `${a * c}/${b * d}`, [`${a + c}/${b + d}`, `${a * d}/${b * c}`, `${a * c}/${b + d}`], { visual: big(`${a}/${b} × ${c}/${d}`) }); };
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

const G5_MATH: Unit[] = [
  { id: 'g5-whole', title: 'Whole Numbers', levels: [
    L('m5a', 'Multiplying big numbers', () => many(8, () => multiMul(3, 2))),
    L('m5b', 'Dividing by 2-digit numbers', () => many(8, longDiv2)),
    L('m5c', 'Order of operations', () => many(8, orderOps)),
    L('m5d', 'Exponents', () => many(8, expo)),
    L('m5e', 'GCF and LCM', () => many(8, gcfLcm)),
  ] },
  { id: 'g5-frac', title: 'Fractions', levels: [
    L('m5f', 'Simplest form', () => many(8, simplify)),
    L('m5g', 'Adding unlike fractions', () => many(8, () => fracUnlike('+'))),
    L('m5h', 'Subtracting unlike fractions', () => many(8, () => fracUnlike('-'))),
    L('m5i', 'Multiplying fractions', () => many(8, fracMul)),
  ] },
  { id: 'g5-dec', title: 'Decimals and Percents', levels: [
    L('m5j', 'Decimal operations', () => many(8, decOps)),
    L('m5k', 'Percents', () => many(8, percent)),
    L('m5l', 'Ratios', () => many(8, ratio)),
  ] },
  { id: 'g5-geo', title: 'Geometry and Data', levels: [
    L('m5m', 'Volume', () => many(8, volume)),
    L('m5n', 'Coordinate grid', () => many(8, coord)),
    L('m5o', 'Averages', () => many(8, avg)),
    L('m5p', 'Angles and shapes', () => many(8, geometry4)),
    L('m5q', '5th grade review', () => shuffle([multiMul(3, 2), longDiv2(), orderOps(), expo(), simplify(), fracUnlike('+'), fracMul(), decOps(), percent(), ratio(), volume(), coord()])),
  ] },
];

export const MATH: Record<Grade, Unit[]> = { 0: K_MATH, 1: G1_MATH, 2: G2_MATH, 3: G3_MATH, 4: G4_MATH, 5: G5_MATH };
export const mathCourse = (g: Grade): Course => ({ id: `math-${g}`, subject: 'math', grade: g, title: 'Math', units: MATH[g] });
