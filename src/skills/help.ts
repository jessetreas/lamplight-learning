// Dynamic learning. When a child struggles with a skill (a station under 2 stars, or the same kind of
// question missed again and again), Lamplight teaches it another way. Each time it rotates:
//   1. Show me how   a narrated, step-by-step example with pictures
//   2. Picture it    the same skill with pictures and choices instead of a keypad
//   3. Smaller steps the easier skill that leads to it, then a little of this one
//   4. Slow & steady fewer questions, one at a time, with the example first
import { Item, Level, Visual, mcNum, one, rnd, shuffle } from '../core/types';
import { Child, PASS, activeChild, today, updateChild } from '../core/profile';
import { BY_SUBJECT, SKILL, Skill } from './library';

export const WAYS = [
  { id: 'show', title: 'Show me how' },
  { id: 'picture', title: 'Picture it' },
  { id: 'steps', title: 'Smaller steps' },
  { id: 'slow', title: 'Slow and steady' },
] as const;

/** Is this child struggling with the skill right now? */
export function struggling(child: Child, skillId: string): boolean {
  const days = [1, 2, 3, 4, 5].map(d => child.levels[`${skillId}:d${d}`]).filter(Boolean);
  const lowStars = days.some(r => r!.plays > 0 && r!.best < PASS);
  const misses = Object.values(child.review).flat().filter(r => r.skill === skillId).length;
  return lowStars || misses >= 3;
}
export const skillOf = (levelId: string) => levelId.replace(/^help:/, '').split(':')[0];
export const helpId = (skillId: string) => `help:${skillId}`;
export const nextWay = (child: Child, skillId: string) => WAYS[(child.help?.[skillId]?.tries ?? 0) % WAYS.length];

/** Mark a way as used, so the next time a different one comes up. */
export function usedHelp(skillId: string, way: string) {
  const c = activeChild(); if (!c) return;
  const h = c.help?.[skillId] ?? { tries: 0, last: '', ways: [] };
  updateChild(c.id, { help: { ...(c.help ?? {}), [skillId]: { tries: h.tries + 1, last: today(), ways: [...h.ways, way].slice(-8) } } });
}

/* ---------- step-by-step examples for each kind of skill ---------- */
const big = (text: string): Visual => ({ v: 'big', text, font: 'math' });
const T = (title: string, steps: [string, Visual?][]): Item => ({ k: 'teach', title, steps: steps.map(([text, visual]) => ({ text, visual })) });
const FRUIT = ['🍎', '⭐', '🐟', '🌸', '🍪'];

const TEACH: Record<string, () => Item> = {
  'number-sense': () => { const n = rnd(3, 9), e = one(FRUIT); return T('Counting', [
    ['Touch each one as you count. Say one number for each.', { v: 'count', e, n }],
    [`${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. The last number you say tells how many.`, { v: 'count', e, n }],
    [`There are ${n}. One more than ${n} is ${n + 1}, and one less is ${n - 1}.`, { v: 'numberline', from: 0, to: 10, step: 1, mark: n }],
  ]); },
  addition: () => { const a = rnd(2, 6), b = rnd(2, 4), e = one(FRUIT); return T('Adding', [
    [`Let's add ${a} plus ${b}. Here are ${a}.`, { v: 'count', e, n: a }],
    [`Now put ${b} more with them.`, { v: 'emoji', items: [...Array(a).fill(e), '➕', ...Array(b).fill(e)], size: 46 }],
    [`Start at ${a} and count on ${b}: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}. So ${a} plus ${b} is ${a + b}.`, { v: 'numberline', from: 0, to: 12, step: 1, mark: a + b, jumps: [a, a + b] }],
  ]); },
  subtraction: () => { const a = rnd(5, 10), b = rnd(1, 4); return T('Taking away', [
    [`Let's do ${a} minus ${b}. Start with ${a}.`, { v: 'count', e: '🍎', n: a }],
    [`Take away ${b}. Cross them out.`, { v: 'emoji', items: [...Array(a - b).fill('🍎'), ...Array(b).fill('❌')], size: 46 }],
    [`Count what's left: ${a - b}. You can also count back from ${a}: ${Array.from({ length: b }, (_, i) => a - i - 1).join(', ')}.`, { v: 'numberline', from: 0, to: 12, step: 1, mark: a - b, jumps: [a, a - b] }],
  ]); },
  'place-value': () => { const t = rnd(1, 9), o = rnd(0, 9), h = Math.random() < 0.5 ? rnd(1, 4) : 0, n = h * 100 + t * 10 + o; return T('Place value', [
    [`Each long stick is a ten. Each little cube is a one.${h ? ' Each big flat is a hundred.' : ''}`, { v: 'blocks', hundreds: h, tens: t, ones: o }],
    [`${h ? `${h} hundreds, ` : ''}${t} tens and ${o} ones.`, { v: 'blocks', hundreds: h, tens: t, ones: o }],
    [`That makes ${n}. The ${t} is in the tens place, so it is worth ${t * 10}.`, big(String(n))],
  ]); },
  'multi-digit': () => { const a = rnd(15, 49), b = rnd(15, 49); const ones = (a % 10) + (b % 10); return T('Adding big numbers', [
    ['Line the numbers up: ones under ones, tens under tens.', { v: 'vertical', top: String(a), bottom: String(b), op: '+' }],
    [`Add the ones first: ${a % 10} plus ${b % 10} is ${ones}.${ones >= 10 ? ` That is more than 9, so write ${ones % 10} and carry 1 ten over to the tens.` : ''}`],
    [`Now the tens: ${Math.floor(a / 10)} plus ${Math.floor(b / 10)}${ones >= 10 ? ' plus the 1 you carried' : ''} is ${Math.floor(a / 10) + Math.floor(b / 10) + (ones >= 10 ? 1 : 0)}. The answer is ${a + b}.`, big(`${a} + ${b} = ${a + b}`)],
  ]); },
  multiplication: () => { const r = rnd(2, 5), c = rnd(2, 6); return T('Multiplying', [
    [`${r} times ${c} means ${r} groups of ${c}. Here are ${r} rows with ${c} in each row.`, { v: 'array', rows: r, cols: c }],
    [`Skip count by ${c}: ${Array.from({ length: r }, (_, i) => c * (i + 1)).join(', ')}.`, { v: 'array', rows: r, cols: c }],
    [`So ${r} times ${c} is ${r * c}. Turn it around and ${c} times ${r} is ${r * c} too!`, big(`${r} × ${c} = ${r * c}`)],
  ]); },
  division: () => { const g = rnd(2, 5), q = rnd(2, 6); return T('Dividing', [
    [`${g * q} divided by ${g} means sharing ${g * q} into ${g} equal groups.`, { v: 'count', e: '🍪', n: Math.min(g * q, 20) }],
    [`Deal them out one at a time, like cards, until they're all gone.`, { v: 'array', rows: g, cols: q, e: '🍪' }],
    [`Each group has ${q}. So ${g * q} divided by ${g} is ${q}. Check it: ${g} times ${q} is ${g * q}.`, big(`${g * q} ÷ ${g} = ${q}`)],
  ]); },
  fractions: () => { const d = one([2, 3, 4, 6, 8]), n = rnd(1, d - 1); return T('Fractions', [
    [`This shape is cut into ${d} equal parts. The bottom number of a fraction tells how many equal parts.`, { v: 'fraction', num: 0, den: d, shape: 'pie' }],
    [`${n} of the parts are colored. The top number tells how many parts we're talking about.`, { v: 'fraction', num: n, den: d, shape: 'pie' }],
    [`So this is ${n} over ${d}, written ${n}/${d}.`, big(`${n}/${d}`)],
  ]); },
  decimals: () => { const n = rnd(1, 99); return T('Decimals', [
    [`A dollar has 100 cents. ${n} cents is ${n} hundredths of a dollar.`, { v: 'coins', coins: [] }],
    [`We write ${n} hundredths as ${(n / 100).toFixed(2)}. The first digit after the dot is tenths, the next is hundredths.`, big((n / 100).toFixed(2))],
  ]); },
  percent: () => T('Percents', [
    ['Percent means "out of 100". 50 percent is 50 out of 100, which is one half.', { v: 'fraction', num: 1, den: 2, shape: 'bar' }],
    ['25 percent is 25 out of 100, which is one fourth. To find 25 percent of 40, take one fourth of 40: 10.', { v: 'fraction', num: 1, den: 4, shape: 'bar' }],
  ]),
  money: () => T('Counting money', [
    ['A penny is 1 cent, a nickel is 5, a dime is 10, and a quarter is 25.', { v: 'coins', coins: ['q', 'd', 'n', 'p'] }],
    ['Start with the biggest coins and count up: 25, then 35, then 40, then 41.', { v: 'coins', coins: ['q', 'd', 'n', 'p'] }],
    ['So these coins make 41 cents.', big('41¢')],
  ]),
  time: () => { const h = rnd(1, 12), m = one([0, 15, 30, 45]); return T('Telling time', [
    ['The short hand points to the hour. The long hand points to the minutes.', { v: 'clock', h, m }],
    [`The short hand is at ${h}. The long hand counts by fives: each number is 5 more minutes.`, { v: 'clock', h, m }],
    [`So the time is ${h}:${String(m).padStart(2, '0')}.`, big(`${h}:${String(m).padStart(2, '0')}`)],
  ]); },
  measurement: () => { const l = rnd(2, 7); return T('Measuring', [
    ['Line up the end of the object with zero on the ruler.', { v: 'ruler', length: l, unit: 'in' }],
    [`Read the number where it ends: ${l} inches.`, { v: 'ruler', length: l, unit: 'in' }],
    ['Remember: 12 inches is a foot, 3 feet is a yard, and 100 centimeters is a meter.'],
  ]); },
  geometry: () => T('Shapes', [
    ['Count the sides and the corners. A triangle has 3 sides.', { v: 'shape', shape: 'triangle' }],
    ['A square has 4 equal sides. A rectangle has 4 sides too, with two long and two short.', { v: 'shape', shape: 'square' }],
    ['Area is how many squares cover the inside. Perimeter is the distance all the way around.', { v: 'array', rows: 3, cols: 4, e: '🟩' }],
  ]),
  data: () => T('Reading a graph', [
    ['Find the bar you want, then look straight across to the numbers on the side.', { v: 'bars', labels: ['🍎', '🍌', '🍇'], values: [4, 6, 2], title: 'Favorite Fruit' }],
    ['The banana bar reaches 6, so 6 people chose banana. The tallest bar is the most.', { v: 'bars', labels: ['🍎', '🍌', '🍇'], values: [4, 6, 2], title: 'Favorite Fruit' }],
  ]),
  patterns: () => T('Patterns', [
    ['A pattern repeats. Say it out loud: apple, star, apple, star.', { v: 'emoji', items: ['🍎', '⭐', '🍎', '⭐', '🍎', '❓'], size: 46 }],
    ['Find the part that repeats, then say what comes next: star!', { v: 'emoji', items: ['🍎', '⭐', '🍎', '⭐', '🍎', '⭐'], size: 46 }],
  ]),
  rounding: () => { const n = rnd(11, 89); return T('Rounding', [
    [`${n} is between ${Math.floor(n / 10) * 10} and ${Math.floor(n / 10) * 10 + 10}.`, { v: 'numberline', from: Math.floor(n / 10) * 10, to: Math.floor(n / 10) * 10 + 10, step: 1, mark: n }],
    [`Look at the ones digit. 5 or more rounds up, 4 or less rounds down. ${n} rounds to ${Math.round(n / 10) * 10}.`, big(`${n} → ${Math.round(n / 10) * 10}`)],
  ]); },
  'pre-algebra': () => T('Order of operations', [
    ['Do the work in order: parentheses first, then exponents, then multiply and divide, then add and subtract.', big('( )  →  x²  →  × ÷  →  + −')],
    ['3 + 4 × 2: multiply first, 4 times 2 is 8, then add 3. The answer is 11.', big('3 + 4 × 2 = 11')],
  ]),
  'word-problems': () => T('Story problems', [
    ['Read the story once all the way through. What is it asking?'],
    ['Find the numbers. Then ask: are things being put together, taken away, grouped, or shared?'],
    ['Put together means add. Take away means subtract. Equal groups means multiply. Sharing means divide.'],
  ]),
  calendar: () => T('The calendar', [
    ['There are 7 days in a week: Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday.'],
    ['There are 12 months in a year, starting with January and ending with December.'],
  ]),
  roman: () => T('Roman numerals', [
    ['I is 1, V is 5, X is 10, L is 50, C is 100.', big('I  V  X  L  C')],
    ['Add when a smaller one comes after: VI is 6. Subtract when it comes before: IV is 4.', big('VI = 6   IV = 4')],
  ]),
};
function teachFor(s: Skill, sample: Item[]): Item {
  for (const t of s.tags) if (TEACH[t]) return TEACH[t]();
  // reading and Bible skills: hear the passage or story again in pieces, then try
  const pas = sample.find(i => i.k === 'passage') as Extract<Item, { k: 'passage' }> | undefined;
  if (pas) {
    const parts = pas.text.match(/[^.!?]+[.!?]+/g) ?? [pas.text];
    const chunks: string[] = []; for (let i = 0; i < parts.length; i += 2) chunks.push(parts.slice(i, i + 2).join(' ').trim());
    return T(`Let's read it together: ${pas.title}`, chunks.map(c => [c] as [string]));
  }
  const story = sample.find(i => i.k === 'story') as Extract<Item, { k: 'story' }> | undefined;
  if (story) return T(story.title, story.steps.map(st => [st.tell, { v: 'emoji', items: [st.e], size: 120 }] as [string, Visual]));
  const why = sample.map(i => (i as any).why).find(Boolean);
  return T(s.title, [[why ?? `Let's look at ${s.title.toLowerCase()} together, one step at a time.`]]);
}
/** A keypad question as a picture-and-choices question. */
function asPicture(it: Item): Item {
  if (it.k === 'number' && typeof it.answer === 'number' && Number.isInteger(it.answer) && it.answer >= 0) {
    const a = it.answer;
    const visual: Visual | undefined = it.visual && it.visual.v !== 'big' ? it.visual : a <= 20 ? { v: 'count', e: '⭐', n: a } : a < 1000 ? { v: 'blocks', hundreds: Math.floor(a / 100), tens: Math.floor(a / 10) % 10, ones: a % 10 } : it.visual;
    const showAnswerPicture = !it.visual || it.visual.v === 'big';
    return mcNum(it.say, a, { read: it.read, visual: showAnswerPicture ? it.visual : visual, why: it.why }, a > 20 ? 10 : 1);
  }
  return it;
}

/** The "learn it another way" station for a skill. */
export function helpLevel(child: Child, levelId: string): Level | undefined {
  const s = SKILL[skillOf(levelId)]; if (!s) return;
  const way = nextWay(child, s.id);
  const prev = (BY_SUBJECT[s.subject] ?? [])[s.rank - 1];
  const easy = () => s.week.make(1);
  const plain = (list: Item[]) => list.filter(i => i.k !== 'passage' && i.k !== 'story' && !(i as any).passage);
  return {
    id: helpId(s.id), title: `${way.title}: ${s.title}`,
    make: () => {
      const day1 = easy();
      // passage skills keep the passage with its questions; other skills practice loose items
      const prac = (list: Item[]) => (plain(list).length ? plain(list) : list.filter(i => i.k !== 'story'));
      let out: Item[];
      if (way.id === 'show') out = [teachFor(s, day1), ...prac(day1).slice(0, 5)];
      else if (way.id === 'picture') out = plain(day1).length ? [...day1.filter(i => i.k === 'story').slice(0, 1), ...plain(easy()).slice(0, 6).map(asPicture)] : prac(day1);
      else if (way.id === 'steps') out = [...(prev && plain(prev.week.make(1)).length ? plain(prev.week.make(1)).slice(0, 4) : []), teachFor(s, day1), ...prac(day1).slice(0, 5)];
      else out = [teachFor(s, day1), ...(plain(day1).length ? shuffle(plain(day1)).slice(0, 4) : prac(day1))];
      if (!out.some(i => i.k !== 'teach')) out.push(...day1.slice(0, 4));
      return out;
    },
  };
}
/** A teach card for one question, for the "Show me" button after a second miss. */
export function teachForItem(levelId: string, it: Item): Item | null {
  const s = SKILL[skillOf(levelId)]; if (!s) return null;
  const why = (it as any).why;
  for (const t of s.tags) if (TEACH[t]) return TEACH[t]();
  return why ? T('Here is why', [[why]]) : null;
}
