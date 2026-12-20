// The 10-level roadmap for each section. Kindergarten, second semester.
// Each level gets a little harder; finishing a level opens the next one.

/* ======================= HEART WORDS ======================= */
// BJU Press Focus on Fives (K5) heart words in lesson order.
// Her 23 flash cards are lessons 11-81. The rest come next in her curriculum.
export type HeartWord = { word: string; sentence: string; lesson: number; deck: boolean };
const H = (word: string, sentence: string, lesson: number, deck = true): HeartWord => ({ word, sentence, lesson, deck });
export const HEART_WORDS: HeartWord[] = [
  H('is', 'Bob is on the big rug.', 11), H('here', 'Come here, Sam!', 16), H('she', 'She has a red bag.', 16),
  H('the', 'The cat sat on the mat.', 21), H('what', 'What is in the box?', 21), H('love', 'I love my dog.', 26), H('my', 'This is my red cap.', 26),
  H('pretty', 'Kim has a pretty doll.', 31), H('says', 'Mom says it is time for bed.', 31), H('little', 'Kim has a little cat.', 36), H('new', 'Tim has a new hat.', 36),
  H('come', 'Come and see the bug.', 41), H('are', 'Tim and Bob are in the van.', 56), H('this', 'This is a big pig.', 56),
  H('for', 'This gift is for Bob.', 61), H('her', 'Pam fed her pet fish.', 61), H('of', 'Pam has a cup of milk.', 66), H('put', 'Sam put the hat on the bed.', 66),
  H('said', '"Hop!" said Tim.', 71), H('you', 'Can you see Tim?', 71), H('to', 'Sam ran to the bus.', 76), H('there', 'The fox is over there.', 81), H('was', 'The dog was in the mud.', 81),
  // next in her curriculum (some from earlier lessons that are not in her deck)
  H('good', 'The cake is good.', 51, false), H('baby', 'The baby can nap.', 46, false), H('mother', 'My mother has a red hat.', 46, false), H('father', 'My father can fix the van.', 46, false),
  H('want', 'I want a snack.', 86, false), H('where', 'Where is my cap?', 91, false), H('give', 'Give the ball to Bob.', 96, false),
  H('Bible', 'Pam reads the Bible with Mom.', 101, false), H('people', 'The people sang a song.', 101, false),
  H('have', 'I have a big dog.', 111, false), H('purple', 'Kim has a purple dress.', 111, false), H('they', 'They sat in the sun.', 121, false),
  H('one', 'Bob has one sock.', 126, false), H('two', 'Sam has two pens.', 126, false), H('orange', 'Bob has an orange cat.', 131, false),
  H('Jesus', 'Jesus loves me.', 136, false), H('were', 'Tim and Pam were at the pond.', 136, false),
  H('our', 'This is our big tent.', 141, false), H('some', 'Bob got some nuts.', 141, false), H('from', 'The note is from Kim.', 146, false), H('who', 'Who is at the door?', 151, false),
  // second half: the everyday words in her readers (kindergarten sight word list)
  H('a', 'Sam has a red ball.', 156, false), H('I', 'I can run fast.', 156, false), H('and', 'Tim and Pam sat.', 156, false), H('can', 'Bob can hop.', 156, false), H('see', 'I see a big bug.', 156, false),
  H('go', 'Let us go to the park.', 157, false), H('we', 'We sat in the sun.', 157, false), H('me', 'Mom hugs me.', 157, false), H('he', 'He has a dog.', 157, false), H('be', 'Be kind to Sam.', 157, false), H('do', 'Do you like cake?', 157, false),
  H('no', 'No, the cat is not wet.', 158, false), H('look', 'Look at the fish!', 158, false), H('like', 'I like red jam.', 158, false), H('play', 'Kim and Pam play tag.', 158, false), H('run', 'Run to Mom!', 158, false),
  H('down', 'The cat sat down.', 159, false), H('up', 'The kite went up.', 159, false), H('in', 'The pig is in the mud.', 159, false), H('it', 'Bob got it.', 159, false), H('with', 'Pam is with Mom.', 159, false), H('all', 'We ate all the nuts.', 159, false),
  H('will', 'Tim will help.', 161, false), H('yes', 'Yes, I can do it!', 161, false), H('into', 'The frog hops into the pond.', 161, false), H('saw', 'I saw a fox.', 161, false), H('went', 'Sam went to bed.', 161, false),
  H('ate', 'Bob ate a ham sandwich.', 162, false), H('came', 'Dad came home.', 162, false), H('ride', 'I ride my bike.', 162, false), H('too', 'Can I come too?', 162, false), H('under', 'The dog is under the bed.', 162, false),
  H('please', 'Please pass the milk.', 163, false), H('thank', 'Thank you, Mom!', 163, false), H('now', 'It is time to go now.', 163, false), H('did', 'Did you see the cat?', 163, false), H('out', 'The sun came out.', 163, false),
  H('that', 'That is my cup.', 164, false), H('then', 'We ate, then we sang.', 164, false), H('them', 'Pet them with care.', 164, false), H('help', 'Can you help me?', 164, false), H('make', 'Let us make a cake.', 164, false), H('away', 'The bird flew away.', 164, false),
  H('funny', 'The clown is funny.', 165, false), H('yellow', 'The sun is yellow.', 165, false), H('blue', 'The sky is blue.', 165, false), H('find', 'Can you find my hat?', 165, false), H('not', 'The bug is not big.', 165, false), H('three', 'I have three pets.', 165, false), H('four', 'A dog has four legs.', 165, false),
];
export const heartKey = (w: string) => 'hw_' + w.toLowerCase();
const W = (...ws: string[]) => ws.map(w => HEART_WORDS.findIndex(x => x.word === w));

export type ReadLevel = { name: string; words: number[]; showSentence: boolean; shuffle?: boolean; count?: number };
export const READ_LEVELS: ReadLevel[] = [
  { name: 'is here she the what', words: W('is', 'here', 'she', 'the', 'what'), showSentence: true },
  { name: 'love my pretty says', words: W('love', 'my', 'pretty', 'says', 'little', 'new'), showSentence: true },
  { name: 'come are this for', words: W('come', 'are', 'this', 'for', 'her'), showSentence: true },
  { name: 'of put said you', words: W('of', 'put', 'said', 'you', 'to', 'there', 'was'), showSentence: true },
  { name: 'My whole deck', words: HEART_WORDS.map((h, i) => (h.deck ? i : -1)).filter(i => i >= 0), showSentence: false, shuffle: true, count: 12 },
  { name: 'good baby mother father', words: W('good', 'baby', 'mother', 'father'), showSentence: true },
  { name: 'want where give', words: W('want', 'where', 'give', 'Bible', 'people'), showSentence: true },
  { name: 'have purple they', words: W('have', 'purple', 'they', 'one', 'two', 'orange'), showSentence: true },
  { name: 'were our some from who', words: W('Jesus', 'were', 'our', 'some', 'from', 'who'), showSentence: true },
  { name: 'Super reader', words: HEART_WORDS.map((_, i) => i), showSentence: false, shuffle: true, count: 15 },
  { name: 'a I and can see', words: W('a', 'I', 'and', 'can', 'see'), showSentence: true },
  { name: 'go we me he be do', words: W('go', 'we', 'me', 'he', 'be', 'do'), showSentence: true },
  { name: 'no look like play run', words: W('no', 'look', 'like', 'play', 'run'), showSentence: true },
  { name: 'down up in it with all', words: W('down', 'up', 'in', 'it', 'with', 'all'), showSentence: true },
  { name: 'Quick look review', words: W('a', 'I', 'and', 'can', 'see', 'go', 'we', 'me', 'he', 'be', 'do', 'no', 'look', 'like', 'play', 'run', 'down', 'up', 'in', 'it', 'with', 'all'), showSentence: false, shuffle: true, count: 12 },
  { name: 'will yes into saw went', words: W('will', 'yes', 'into', 'saw', 'went'), showSentence: true },
  { name: 'ate came ride too under', words: W('ate', 'came', 'ride', 'too', 'under'), showSentence: true },
  { name: 'please thank now did out', words: W('please', 'thank', 'now', 'did', 'out', 'that', 'then', 'them'), showSentence: true },
  { name: 'help make away funny yellow', words: W('help', 'make', 'away', 'funny', 'yellow', 'blue', 'find', 'not', 'three', 'four'), showSentence: true },
  { name: 'Reading queen', words: HEART_WORDS.map((_, i) => i), showSentence: false, shuffle: true, count: 20 },
];

// Words a speech recognizer may hear in place of the target
export const SOUNDS_LIKE: Record<string, string[]> = {
  to: ['two', 'too', '2'], two: ['to', 'too', '2'], for: ['four', 'fore', '4'], one: ['won', '1'], here: ['hear'],
  there: ['their', "they're", 'theyre'], new: ['knew', 'gnu'], would: ['wood'], some: ['sum'], your: ["you're", 'youre', 'yore'],
  you: ['u', 'ewe', 'yew'], are: ['r', 'our'], who: ['hoo', 'whoo'], she: ['shea'], says: ['sez'], been: ['bin', 'ben'],
  do: ['due', 'dew'], saw: ['sore'], put: ['putt'], once: ['wants'], her: ['hur'], of: ['uv'], the: ['thee', 'da', 'duh'],
  my: ['mi'], look: ['luke'], very: ['vary'], were: ['whirr', "we're"],
  a: ['uh', 'ah', 'ay', 'eh'], i: ['eye', 'aye', 'hi'], be: ['bee', 'b'], see: ['sea', 'c', 'si'], no: ['know', 'noh'], too: ['to', 'two', '2'],
  ate: ['eight', '8'], four: ['for', 'fore', '4'], blue: ['blew'], we: ['wee', 'oui'], in: ['inn'], three: ['3', 'tree'], go: ['goh'],
  he: ['hee'], me: ['mi'], up: ['op'], it: ['eat'], then: ['than', 'den'], them: ['dem'], that: ['dat'], did: ['dead'], run: ['ron'], out: ['owt'],
};

/* ======================= MATH ======================= */
export type MathKind = 'count' | 'more' | 'add' | 'sub' | 'make10' | 'bigger';
export type MathLevel = { name: string; kinds: MathKind[]; max: number; min?: number; pictures: boolean; choices: number; problems: number };
export const MATH_LEVELS: MathLevel[] = [
  { name: 'Count to 10', kinds: ['count'], min: 1, max: 10, pictures: true, choices: 3, problems: 8 },
  { name: 'Count to 20', kinds: ['count'], min: 8, max: 20, pictures: true, choices: 3, problems: 8 },
  { name: 'Which has more?', kinds: ['more'], max: 10, pictures: true, choices: 2, problems: 8 },
  { name: 'Adding to 5', kinds: ['add'], max: 5, pictures: true, choices: 3, problems: 8 },
  { name: 'Taking away to 5', kinds: ['sub'], max: 5, pictures: true, choices: 3, problems: 8 },
  { name: 'Adding to 10', kinds: ['add'], max: 10, pictures: true, choices: 4, problems: 8 },
  { name: 'Taking away to 10', kinds: ['sub'], max: 10, pictures: true, choices: 4, problems: 8 },
  { name: 'Make 10', kinds: ['make10'], max: 10, pictures: true, choices: 4, problems: 8 },
  { name: 'Quick math to 5', kinds: ['add', 'sub'], max: 5, pictures: false, choices: 4, problems: 10 },
  { name: 'Math princess', kinds: ['add', 'sub', 'make10', 'bigger'], max: 10, pictures: false, choices: 4, problems: 10 },
];

export type Problem = { kind: MathKind; a: number; b: number; answer: number; choices: number[] };
const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
function shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function choicesFor(answer: number, n: number, lo: number, hi: number) {
  const set = new Set([answer]);
  const near = shuffle([answer - 1, answer + 1, answer - 2, answer + 2, answer + 3, answer - 3]).filter(x => x >= lo && x <= hi);
  for (const x of near) { if (set.size >= n) break; set.add(x); }
  while (set.size < n) set.add(ri(lo, hi));
  return shuffle([...set]).sort((a, b) => a - b);
}

export function makeProblem(L: MathLevel, prev?: Problem): Problem {
  for (let tries = 0; tries < 20; tries++) {
    const kind = L.kinds[ri(0, L.kinds.length - 1)];
    let p: Problem;
    if (kind === 'count') { const a = ri(L.min ?? 1, L.max); p = { kind, a, b: 0, answer: a, choices: choicesFor(a, L.choices, 0, 20) }; }
    else if (kind === 'more' || kind === 'bigger') {
      let a = ri(1, L.max), b = ri(1, L.max); while (a === b) b = ri(1, L.max);
      p = { kind, a, b, answer: a > b ? 0 : 1, choices: [0, 1] };
    } else if (kind === 'add') { const s = ri(2, L.max), a = ri(1, s - 1); p = { kind, a, b: s - a, answer: s, choices: choicesFor(s, L.choices, 0, 10) }; }
    else if (kind === 'sub') { const a = ri(2, L.max), b = ri(1, a - 1); p = { kind, a, b, answer: a - b, choices: choicesFor(a - b, L.choices, 0, 10) }; }
    else { const a = ri(1, 9); p = { kind: 'make10', a, b: 10 - a, answer: 10 - a, choices: choicesFor(10 - a, L.choices, 0, 10) }; }
    if (!prev || prev.kind !== p.kind || prev.a !== p.a || prev.b !== p.b) return p;
  }
  return makeProblem({ ...L, kinds: ['count'] });
}

/* ======================= LISTEN & DRAW ======================= */
import type { StepSpec } from '../draw/recognize';
export type DrawStep = StepSpec & { voice: string; label: string };
export type Mission = DrawStep[];
const S = {
  circle: { kind: 'circle', voice: 'd_circle', label: 'Draw a circle' },
  square: { kind: 'square', voice: 'd_square', label: 'Draw a square' },
  triangle: { kind: 'triangle', voice: 'd_triangle', label: 'Draw a triangle' },
  line: { kind: 'line', voice: 'd_line', label: 'Draw a line' },
} as const;
const write = (n: number): DrawStep => ({ kind: 'digit', digit: n, voice: `d_write_${n}`, label: `Write the number ${n}` });
const thr = (shape: 'circle' | 'square' | 'triangle', ref: number): DrawStep => ({ kind: 'line', rel: 'through', ref, voice: `d_line_through_${shape}`, label: `Line through the ${shape}` });
const circleAround = (what: 'square' | 'triangle' | 'number', ref: number): DrawStep => ({ kind: 'circle', rel: 'around', ref, voice: `d_circle_around_${what}`, label: `Circle around the ${what}` });
const boxAround = (what: 'circle' | 'triangle' | 'number', ref: number): DrawStep => ({ kind: 'square', rel: 'around', ref, voice: `d_box_around_${what}`, label: `Box around the ${what}` });
const inSquare = (k: 'circle' | 'triangle', ref: number): DrawStep => ({ kind: k, rel: 'inside', ref, voice: `d_${k}_inside_square`, label: `${k === 'circle' ? 'Circle' : 'Triangle'} inside the square` });
const under = (ref: number): DrawStep => ({ kind: 'line', rel: 'under', ref, voice: 'd_line_under_number', label: 'Line under the number' });

export type DrawLevel = { name: string; missions: Mission[] };
export const DRAW_LEVELS: DrawLevel[] = [
  { name: 'Shapes', missions: [[S.circle], [S.square], [S.triangle]] },
  { name: 'Numbers 1 2 3', missions: [[write(1)], [write(2)], [write(3)]] },
  { name: 'Line through it', missions: [[S.circle, thr('circle', 0)], [S.square, thr('square', 0)], [S.triangle, thr('triangle', 0)]] },
  { name: 'Numbers 4 5 6', missions: [[write(4)], [write(5)], [write(6)]] },
  { name: 'Inside and around', missions: [[S.square, inSquare('circle', 0)], [S.triangle, circleAround('triangle', 0)], [S.circle, boxAround('circle', 0)]] },
  { name: 'Numbers 7 8 9', missions: [[write(7)], [write(8)], [write(9)]] },
  { name: 'Number games', missions: [[write(3), boxAround('number', 0)], [write(5), under(0)], [write(7), circleAround('number', 0)]] },
  { name: 'Three steps', missions: [
    [S.triangle, thr('triangle', 0), circleAround('triangle', 0)],
    [S.square, inSquare('triangle', 0), thr('square', 0)],
    [write(4), under(0), circleAround('number', 0)],
  ] },
  { name: 'Four steps', missions: [
    [S.circle, thr('circle', 0), boxAround('circle', 0), write(2)],
    [S.square, inSquare('circle', 0), thr('square', 0), write(6)],
    [write(8), boxAround('number', 0), S.triangle, thr('triangle', 2)],
  ] },
  { name: 'Super listener', missions: [
    [S.triangle, thr('triangle', 0), circleAround('triangle', 0), write(3), boxAround('number', 3)],
    [S.square, inSquare('circle', 0), thr('square', 0), write(5), under(3)],
    [S.circle, boxAround('circle', 0), write(9), circleAround('number', 2), thr('circle', 0)],
  ] },
];
