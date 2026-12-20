// Writing, kindergarten to 5th grade: handwriting and composition together.
// Handwriting: pre-writing strokes and print in K-1, print mastery then cursive from the middle of
// 2nd grade, cursive capitals in 3rd, cursive fluency (Scripture copywork) in 4th and 5th.
// Composition: sentences in K, then narrative, opinion, informative and letter writing in 1st,
// paragraphs in 2nd, multi-paragraph pieces in 3rd-4th, and essays and research in 5th.
// Each week: a short lesson, handwriting (trace, then fade, then on your own), composition
// practice, and most weeks a journal page the child really writes, saved for grown-ups.
import { Course, Grade, Item, one, pick, shuffle } from '../core/types';
import { activeChild } from '../core/profile';
import { Day, Week, yearCourse } from './year';
import { COMP } from './writingBank';

type Spec = {
  t: string;
  tags?: string;
  /** handwriting lines for the week (print unless cursive) */
  hand?: string[] | (() => string[]);
  cursive?: boolean;
  /** composition topics from the bank */
  comp?: string[];
  /** journal prompt and ideas */
  j?: [string, string[]?];
  /** a handwriting lesson instead of a composition lesson */
  how?: string[];
};

const HAND_HOW = {
  grip: ['Sit tall with your feet flat on the floor.', 'Pinch the pencil with your thumb and pointer finger, and let it rest on your middle finger.', 'Hold the paper, or the iPad, steady with your other hand.'],
  strokes: ['Lines go from top to bottom, and from left to right.', 'Start at the green dot.', 'Go slowly and stay on the dots.'],
  lower: ['Start each letter at the green dot.', 'Small letters touch the dashed middle line. Tall letters touch the top line.', 'Tails hang below the base line.'],
  upper: ['Capital letters are tall: they touch the top line and sit on the base line.', 'Start at the green dot, at the top.', 'Use capitals to start names and sentences.'],
  nums: ['Numbers sit on the base line and touch the top line.', 'Start at the green dot.', 'Two-digit numbers have a little space between digits.'],
  name: ['Your name starts with a capital letter.', 'The rest of the letters are lowercase.', 'Write it so others can read it!'],
  size: ['Tall letters: b, d, f, h, k, l, t. They touch the top line.', 'Small letters stay below the dashed line.', 'Tail letters: g, j, p, q, y. They hang below.'],
  cursive: ['In cursive, letters hold hands: they join with a connecting stroke.', 'Most letters start with an upstroke from the base line.', 'Write the whole word, then dot your i\'s and cross your t\'s.'],
  capitals: ['Cursive capitals begin names and sentences.', 'Many capitals do not join the next letter.', 'Watch the start dot and the loops.'],
  fluency: ['Sit tall and keep a relaxed grip.', 'Let your letters lean the same way.', 'Write smoothly. Speed comes from practice, not rushing.'],
};

const nameLine = () => {
  const n = (activeChild()?.name ?? 'Grace').split(/\s+/)[0].replace(/[^A-Za-z]/g, '');
  return n ? n[0].toUpperCase() + n.slice(1, 12).toLowerCase() : 'Grace';
};
const noMarks = (t: string) => t.replace(/[^A-Za-z0-9 ]/g, '');
const writeIt = (text: string, mode: 'trace' | 'fade' | 'free', cursive?: boolean): Item => ({
  k: 'write', text: mode === 'free' && !cursive ? noMarks(text) : text, mode, cursive, show: mode === 'free',
  say: mode === 'trace' ? `Trace ${text.length === 1 ? 'the ' : ''}${say(text)}.` : mode === 'fade' ? `Write ${say(text)}. Use the light letters to help.` : `Now write ${say(text)} on your own.`,
});
const say = (t: string) => (t.length === 1 && /[a-z]/.test(t) ? `little ${t}` : t.length === 1 && /[A-Z]/.test(t) ? `capital ${t}` : t === '|' ? 'a line down' : t === '-' ? 'a line across' : t === '/' || t === '\\' ? 'a slanted line' : t === '+' ? 'a cross' : t);

function week(s: Spec): Week {
  const hands = () => (typeof s.hand === 'function' ? s.hand() : s.hand ?? []);
  const lesson: Item | null = s.how ? { k: 'teach', title: s.t, steps: s.how.map(text => ({ text })) }
    : s.comp?.length ? { k: 'teach', title: s.t, steps: COMP[s.comp[0]].teach.map(text => ({ text })) } : null;
  const comp = (n: number) => (s.comp?.length ? Array.from({ length: n }, () => one(COMP[one(s.comp!)].bank)()) : []);
  const journal = (): Item[] => (s.j ? [{ k: 'journal', prompt: s.j[0], say: s.j[0], ideas: s.j[1], cursive: s.cursive }] : []);
  const hand = (mode: 'trace' | 'fade' | 'free', n: number) => {
    const h = hands(); if (!h.length) return [];
    // strokes and punctuation are traced and faded, never written free
    const pool = mode === 'free' ? h.filter(x => s.cursive || /[A-Za-z0-9]/.test(x)) : h;
    if (!pool.length) return shuffle(h).concat(shuffle(h)).slice(0, n).map(x => writeIt(x, 'fade', s.cursive));
    return shuffle(pool).concat(shuffle(pool)).slice(0, n).map(x => writeIt(x, mode, s.cursive));
  };
  const hasHand = !!hands().length;
  return {
    title: s.t,
    tags: [s.tags ?? '', ...(s.comp ?? []), s.cursive ? 'cursive' : '', s.j ? 'journal' : ''].filter(Boolean),
    days: [s.t, `Practice: ${s.t}`, s.j ? `Write: ${s.t}` : `On your own: ${s.t}`],
    make: (d: Day) => {
      if (d === 1) return [...(lesson ? [lesson] : []), ...hand('trace', hasHand && !s.comp ? 4 : 2), ...comp(s.comp ? 3 : 0)];
      if (d === 2) return [...hand('fade', hasHand && !s.comp ? 4 : 2), ...comp(s.comp ? 4 : 0)];
      return [...hand(hasHand ? 'free' : 'fade', hasHand && !s.comp ? 3 : 1), ...comp(s.comp ? 2 : 0), ...journal()];
    },
  };
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const K: Spec[] = [
  { t: 'Ready to write', tags: 'grip ready to write', hand: ['|', '|', '-', '-'], how: HAND_HOW.grip },
  { t: 'Lines and curves', tags: 'lines and curves strokes', hand: ['|', '-', '/', '\\', '+', 'o'], how: HAND_HOW.strokes },
  { t: 'Letters c and o', tags: 'lowercase', hand: ['c', 'o'], how: HAND_HOW.lower },
  { t: 'Letters a and d', tags: 'lowercase', hand: ['a', 'd'], how: HAND_HOW.lower },
  { t: 'Letters g and q', tags: 'lowercase', hand: ['g', 'q'], how: HAND_HOW.lower },
  { t: 'Letters l and t', tags: 'lowercase', hand: ['l', 't'], how: HAND_HOW.lower },
  { t: 'Letters i and j', tags: 'lowercase', hand: ['i', 'j'], how: HAND_HOW.lower },
  { t: 'Letters k and y', tags: 'lowercase', hand: ['k', 'y'], how: HAND_HOW.lower },
  { t: 'Letters u and w', tags: 'lowercase', hand: ['u', 'w'], how: HAND_HOW.lower },
  { t: 'Letters v and x', tags: 'lowercase', hand: ['v', 'x'], how: HAND_HOW.lower },
  { t: 'Letters z and e', tags: 'lowercase', hand: ['z', 'e'], how: HAND_HOW.lower },
  { t: 'Letters f and h', tags: 'lowercase', hand: ['f', 'h'], how: HAND_HOW.lower },
  { t: 'Letters b and n', tags: 'lowercase', hand: ['b', 'n'], how: HAND_HOW.lower },
  { t: 'Letters m and r', tags: 'lowercase', hand: ['m', 'r'], how: HAND_HOW.lower },
  { t: 'Letters p and s', tags: 'lowercase', hand: ['p', 's'], how: HAND_HOW.lower },
  { t: 'All the lowercase letters', tags: 'lowercase', hand: () => pick(LOWER, 8), how: HAND_HOW.lower },
  { t: 'Capitals L, F, E, H, T, I', tags: 'capital', hand: ['L', 'F', 'E', 'H', 'T', 'I'], how: HAND_HOW.upper },
  { t: 'Capitals D, P, B, R', tags: 'capital', hand: ['D', 'P', 'B', 'R'], how: HAND_HOW.upper },
  { t: 'Capitals N, M, V, W', tags: 'capital', hand: ['N', 'M', 'V', 'W'], how: HAND_HOW.upper },
  { t: 'Capitals X, Y, Z, K, A', tags: 'capital', hand: ['X', 'Y', 'Z', 'K', 'A'], how: HAND_HOW.upper },
  { t: 'Capitals C, O, Q, G, S, U, J', tags: 'capital', hand: ['C', 'O', 'Q', 'G', 'S', 'U', 'J'], how: HAND_HOW.upper },
  { t: 'All the capital letters', tags: 'capital', hand: () => pick(UPPER, 8), how: HAND_HOW.upper },
  { t: 'Numbers 0 to 5', tags: 'numbers', hand: ['0', '1', '2', '3', '4', '5'], how: HAND_HOW.nums },
  { t: 'Numbers 6 to 10', tags: 'numbers', hand: ['6', '7', '8', '9', '10'], how: HAND_HOW.nums },
  { t: 'Numbers 11 to 20', tags: 'numbers', hand: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], how: HAND_HOW.nums },
  { t: 'My name', tags: 'my name', hand: () => [nameLine()], how: HAND_HOW.name },
  { t: 'My first words', tags: 'words', hand: ['cat', 'dog', 'sun', 'mom', 'dad', 'God'], comp: ['spaces'] },
  { t: 'Spaces between words', tags: 'spaces', hand: ['I am', 'a cat', 'my dog', 'I see'], comp: ['spaces'] },
  { t: 'Writing a sentence', tags: 'sentence', hand: ['I can run.', 'I see a dog.', 'God is good.'], comp: ['sentence'], j: ['Write a sentence about something you like.', ['my dog', 'pizza', 'the park']] },
  { t: 'Draw and write', tags: 'draw and write tell about', comp: ['drawWrite'], j: ['Draw your family. Write their names.'] },
  { t: 'Words about God\'s world', tags: 'words', hand: ['sun', 'sky', 'tree', 'bird', 'fish'], comp: ['drawWrite'], j: ['Draw something God made. Write its name.'] },
  { t: 'Tell about a picture', tags: 'draw and write tell about', hand: ['I like it.', 'It is big.'], comp: ['drawWrite', 'sentence'], j: ['Draw a picture of you playing. Write one sentence about it.'] },
  { t: 'Capitals and periods', tags: 'sentence', hand: ['We pray.', 'I run.', 'Mom sings.'], comp: ['sentence'] },
  { t: 'Thank-you words', tags: 'sentence', hand: ['thank you', 'love', 'Jesus'], comp: ['sentence'], j: ['Write "thank you" to someone you love.'] },
  { t: 'A sentence on my own', tags: 'sentence spaces', hand: ['I can help.', 'I love you.'], comp: ['sentence', 'spaces'], j: ['Write a sentence about your best day.'] },
  { t: 'Kindergarten writing review', tags: 'lowercase capital numbers', hand: () => [...pick(LOWER, 3), ...pick(UPPER, 2), String(Math.floor(Math.random() * 21)), nameLine()], comp: ['sentence'] },
];

const G1: Spec[] = [
  { t: 'Tall, small and tail letters', tags: 'letter size tall, small on the line', hand: ['tall', 'small', 'dog', 'big'], how: HAND_HOW.size },
  { t: 'Spacing letters and words', tags: 'spacing spaces', hand: ['I can see', 'my red hat', 'we are glad'], comp: ['spaces'] },
  { t: 'Complete sentences', tags: 'complete sentences', hand: ['We can run.', 'Ben has a cap.'], comp: ['complete'] },
  { t: 'Capitals and end marks', tags: 'complete sentences', hand: ['Is it big?', 'I am glad!'], comp: ['sentence', 'edit'] },
  { t: 'Naming and telling parts', tags: 'complete sentences', hand: ['The cat naps.', 'Dad cooks.'], comp: ['complete'] },
  { t: 'My true story: the beginning', tags: 'narrative true story', hand: ['One day', 'Last week'], comp: ['narrative'], j: ['Write the beginning of a true story about you.', ['a trip', 'a birthday', 'a new pet']] },
  { t: 'My true story: in order', tags: 'narrative true story', hand: ['First', 'Next', 'Last'], comp: ['narrative', 'transitions'], j: ['Write three things that happened in order. Use first, next, and last.'] },
  { t: 'My true story: feelings', tags: 'narrative', hand: ['I felt happy.', 'I was sad.'], comp: ['narrative'], j: ['Write about a time you felt very happy. Tell why.'] },
  { t: 'Copy a sentence neatly', tags: 'copy letter size', hand: ['God is love.', 'Jesus saves.', 'Be kind.'], comp: ['copy'] },
  { t: 'What I think', tags: 'opinion', hand: ['I think', 'I like it.'], comp: ['opinion'] },
  { t: 'Giving reasons', tags: 'opinion', hand: ['because', 'I like dogs.'], comp: ['opinion'], j: ['What is the best animal? Tell why.', ['because...']] },
  { t: 'Opinion with an ending', tags: 'opinion', hand: ['That is why', 'the best'], comp: ['opinion'], j: ['What is the best season? Give a reason and an ending.'] },
  { t: 'Facts about a topic', tags: 'informative facts', hand: ['Frogs hop.', 'Bees buzz.'], comp: ['informative'] },
  { t: 'How-to writing', tags: 'informative how-to', hand: ['First', 'Then', 'Last'], comp: ['informative', 'transitions'], j: ['Tell how to make a sandwich. Use first, then, and last.'] },
  { t: 'Informative closing', tags: 'informative facts', hand: ['Now you know', 'about frogs'], comp: ['informative'], j: ['Write three facts about an animal you know.'] },
  { t: 'A friendly letter', tags: 'letter', hand: ['Dear Grandma', 'Love,'], comp: ['letter'], j: ['Write a letter to someone in your family.', ['Dear...', 'Love,']] },
  { t: 'A thank-you note', tags: 'letter thank', hand: ['Thank you', 'for the gift'], comp: ['letter'], j: ['Write a thank-you note to a friend or teacher.'] },
  { t: 'Adding details', tags: 'revise', hand: ['a big red ball', 'a soft cat'], comp: ['revise', 'description'] },
  { t: 'Fixing capitals and periods', tags: 'edit', hand: ['On Sunday', 'We went home.'], comp: ['edit'] },
  { t: 'Asking sentences', tags: 'complete sentences', hand: ['Can you come?', 'Who is it?'], comp: ['sentence', 'edit'], j: ['Write two questions you would ask a pilot.'] },
  { t: 'Exciting sentences', tags: 'complete sentences', hand: ['We won!', 'It is snowing!'], comp: ['sentence'] },
  { t: 'Describing words', tags: 'informative', hand: ['soft', 'shiny', 'loud', 'sweet'], comp: ['description'], j: ['Describe your favorite food. How does it look, smell, and taste?'] },
  { t: 'A story about a pet', tags: 'narrative', hand: ['my pet', 'He ran.'], comp: ['narrative'], j: ['Write a story about a pet, real or pretend.'] },
  { t: 'A book I like', tags: 'opinion', hand: ['I liked it', 'because'], comp: ['opinion'], j: ['Tell about a book you like and why.'] },
  { t: 'An animal report', tags: 'informative facts', hand: ['lives in', 'eats'], comp: ['informative', 'notes'], j: ['Write facts about an animal: where it lives and what it eats.'] },
  { t: 'Retelling a Bible story', tags: 'narrative', hand: ['Noah', 'David', 'Jonah'], comp: ['narrative', 'summary'], j: ['Retell a Bible story you know in your own words.'] },
  { t: 'Copying a Bible verse', tags: 'copy', hand: ['Pray always.', 'Be glad.', 'God is love.'], comp: ['copy'] },
  { t: 'Joining sentences with and', tags: 'complete sentences', hand: ['and', 'Tom and I'], comp: ['complete'] },
  { t: 'Poems that rhyme', tags: 'informative', hand: ['cat hat', 'sun fun'], comp: ['poetry'], j: ['Write a short poem with two rhyming words.'] },
  { t: 'A letter to a missionary', tags: 'letter', hand: ['Dear friend', 'I pray'], comp: ['letter'], j: ['Write a letter to a missionary. Tell them you are praying for them.'] },
  { t: 'Weather journal', tags: 'informative facts', hand: ['sunny', 'rainy', 'windy'], comp: ['informative'], j: ['Write about today\'s weather. What do you see and feel?'] },
  { t: 'Revise and edit my story', tags: 'revise edit', hand: ['better', 'fixed'], comp: ['revise', 'edit'] },
  { t: 'My favorite holiday', tags: 'narrative', hand: ['Christmas', 'Easter'], comp: ['narrative'], j: ['Write about your favorite holiday and what your family does.'] },
  { t: 'Neat handwriting check', tags: 'copy letter size spacing', hand: ['The quick fox', 'jumps over', 'a lazy dog'], comp: ['copy'] },
  { t: 'All about my family', tags: 'narrative informative', hand: ['my family', 'We love'], comp: ['description'], j: ['Write about the people in your family.'] },
  { t: '1st grade writing review', tags: 'complete sentences opinion informative narrative', hand: ['I can write!', 'Jesus saves.'], comp: ['sentence', 'opinion', 'informative', 'narrative'], j: ['Write about something you learned this year.'] },
];

const G2: Spec[] = [
  { t: 'Print review: neat and quick', tags: 'print', hand: ['Sunday school', 'kind words', 'a happy home'], how: HAND_HOW.size },
  { t: 'Sentences review', tags: 'print', hand: ['We read daily.'], comp: ['complete', 'sentence'] },
  { t: 'Paragraphs: the topic sentence', tags: 'paragraph', hand: ['main idea'], comp: ['paragraph'] },
  { t: 'Paragraphs: detail sentences', tags: 'paragraph', hand: ['details'], comp: ['paragraph'], j: ['Write a topic sentence about your town and two detail sentences.'] },
  { t: 'Paragraphs: the closing sentence', tags: 'paragraph', hand: ['In the end'], comp: ['paragraph'], j: ['Write a paragraph about your favorite place, with a closing sentence.'] },
  { t: 'Narrative: beginning, middle and end', tags: 'narrative beginning, middle', hand: ['beginning', 'middle', 'end'], comp: ['narrative'], j: ['Write a story about a time you were surprised. Give it a beginning, middle, and end.'] },
  { t: 'Narrative: details and feelings', tags: 'narrative', hand: ['My heart raced'], comp: ['narrative', 'description'], j: ['Write about a time you were brave.'] },
  { t: 'Opinion: reasons', tags: 'opinion', hand: ['I believe'], comp: ['opinion'], j: ['Should kids have a pet? Give two reasons.'] },
  { t: 'Opinion: linking words', tags: 'opinion', hand: ['because', 'also'], comp: ['opinion', 'transitions'] },
  { t: 'Informative: facts and definitions', tags: 'informative', hand: ['is a kind of'], comp: ['informative'] },
  { t: 'Report: an animal', tags: 'informative report', hand: ['habitat', 'diet'], comp: ['informative', 'notes'], j: ['Write a paragraph report about an animal: what it is, where it lives, what it eats.'] },
  { t: 'Revise: add details', tags: 'revise', hand: ['more detail'], comp: ['revise'] },
  { t: 'Edit: C.U.P.S.', tags: 'edit', hand: ['Capitals', 'Spelling'], comp: ['edit'] },
  { t: 'A friendly letter', tags: 'letter', hand: ['Dear Pastor', 'Sincerely,'], comp: ['letter'], j: ['Write a friendly letter to a grandparent about your week.'] },
  { t: 'Poetry: rhyme and senses', tags: 'poem poetry', hand: ['bright night'], comp: ['poetry'], j: ['Write a poem about snow or rain using your senses.'] },
  { t: 'Print mastery check', tags: 'print', hand: ['The quick fox', 'jumps over', 'the lazy dog'], how: HAND_HOW.size },
  { t: 'Cursive: i, t, u, w', tags: 'begin cursive', cursive: true, hand: ['i', 't', 'u', 'w'], how: HAND_HOW.cursive },
  { t: 'Cursive: e, l, b, h, k, f', tags: 'cursive', cursive: true, hand: ['e', 'l', 'b', 'h', 'k', 'f'], how: HAND_HOW.cursive },
  { t: 'Cursive: r, s, j, p', tags: 'cursive', cursive: true, hand: ['r', 's', 'j', 'p'], how: HAND_HOW.cursive },
  { t: 'Cursive: a, d, g, q, c, o', tags: 'cursive', cursive: true, hand: ['a', 'd', 'g', 'q', 'c', 'o'], how: HAND_HOW.cursive },
  { t: 'Cursive: n, m, x, y, z, v', tags: 'cursive', cursive: true, hand: ['n', 'm', 'x', 'y', 'z', 'v'], how: HAND_HOW.cursive },
  { t: 'Cursive: joining letters', tags: 'cursive', cursive: true, hand: ['it', 'we', 'up', 'tie', 'wet'], how: HAND_HOW.cursive },
  { t: 'Narrative: a time I helped', tags: 'narrative', cursive: true, hand: ['help', 'kind'], comp: ['narrative'], j: ['Write about a time you helped someone. What happened?'] },
  { t: 'Opinion: the best book', tags: 'opinion', cursive: true, hand: ['book', 'read'], comp: ['opinion'], j: ['What is the best book you have read? Give reasons.'] },
  { t: 'Informative: how-to', tags: 'informative', cursive: true, hand: ['first', 'next'], comp: ['informative', 'transitions'], j: ['Explain how to plant a seed, step by step.'] },
  { t: 'Revise: stronger words', tags: 'revise', cursive: true, hand: ['raced', 'shouted'], comp: ['revise', 'wordChoice'] },
  { t: 'Poetry: acrostic', tags: 'poem poetry', cursive: true, hand: ['joy', 'love'], comp: ['poetry'], j: ['Write an acrostic poem using the letters of J O Y.'] },
  { t: 'A thank-you letter', tags: 'letter', cursive: true, hand: ['thank you', 'grateful'], comp: ['letter'], j: ['Write a thank-you letter to someone who helped you.'] },
  { t: 'Cursive words: family', tags: 'cursive', cursive: true, hand: ['mom', 'dad', 'love', 'home', 'baby'], how: HAND_HOW.cursive },
  { t: 'Report: a place', tags: 'informative report', cursive: true, hand: ['map', 'river'], comp: ['informative', 'notes'], j: ['Write a short report about a state or country you would like to visit.'] },
  { t: 'Edit a friend\'s writing', tags: 'edit', cursive: true, hand: ['fix', 'check'], comp: ['edit'] },
  { t: 'Cursive words: Bible words', tags: 'cursive', cursive: true, hand: ['joy', 'hope', 'pray', 'grace', 'faith'], how: HAND_HOW.cursive },
  { t: 'Narrative: retell a Bible story', tags: 'narrative', cursive: true, hand: ['ark', 'flood'], comp: ['narrative', 'summary'], j: ['Retell the story of Noah, with a beginning, middle, and end.'] },
  { t: 'Opinion: persuade a friend', tags: 'opinion', cursive: true, hand: ['should', 'reason'], comp: ['opinion', 'persuasive'], j: ['Convince a friend to read your favorite book.'] },
  { t: 'Cursive practice: short sentences', tags: 'cursive', cursive: true, hand: ['God is good', 'we pray', 'be kind'], how: HAND_HOW.cursive },
  { t: '2nd grade writing review', tags: 'paragraph narrative opinion informative revise edit poetry', cursive: true, hand: ['the end', 'well done'], comp: ['paragraph', 'narrative', 'opinion', 'informative', 'edit'], j: ['Write a paragraph about the best part of 2nd grade.'] },
];

const G3: Spec[] = [
  { t: 'Cursive lowercase review', tags: 'cursive lowercase cursive letters', cursive: true, hand: () => pick(LOWER, 6), how: HAND_HOW.cursive },
  { t: 'Cursive capitals A to G', tags: 'cursive capital', cursive: true, hand: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], how: HAND_HOW.capitals },
  { t: 'Cursive capitals H to N', tags: 'cursive capital', cursive: true, hand: ['H', 'I', 'J', 'K', 'L', 'M', 'N'], how: HAND_HOW.capitals },
  { t: 'Cursive capitals O to U', tags: 'cursive capital', cursive: true, hand: ['O', 'P', 'Q', 'R', 'S', 'T', 'U'], how: HAND_HOW.capitals },
  { t: 'Cursive capitals V to Z', tags: 'cursive capital', cursive: true, hand: ['V', 'W', 'X', 'Y', 'Z'], how: HAND_HOW.capitals },
  { t: 'Cursive words: names and places', tags: 'cursive words', cursive: true, hand: ['Jesus', 'Bethlehem', 'Moses', 'Texas', 'Ohio'], how: HAND_HOW.capitals },
  { t: 'Cursive sentences', tags: 'cursive sentence', cursive: true, hand: ['God made all', 'Jesus is Lord.'], how: HAND_HOW.cursive },
  { t: 'Paragraphs with transitions', tags: 'paragraph transition', cursive: true, hand: ['First of all', 'In addition'], comp: ['paragraph', 'transitions'], j: ['Write a paragraph about your morning, using transition words.'] },
  { t: 'Narrative with dialogue', tags: 'dialogue narrative', cursive: true, hand: ['said Mom'], comp: ['dialogue', 'narrative'], j: ['Write a short story where two characters talk. Use quotation marks.'] },
  { t: 'Narrative: a strong ending', tags: 'narrative', cursive: true, hand: ['At last'], comp: ['narrative'], j: ['Finish this story: "The door creaked open, and..."'] },
  { t: 'Opinion piece: reasons', tags: 'opinion', cursive: true, hand: ['I believe'], comp: ['opinion', 'persuasive'], j: ['Should every family have a garden? Give three reasons.'] },
  { t: 'Opinion piece: conclusion', tags: 'opinion', cursive: true, hand: ['In conclusion'], comp: ['opinion'] },
  { t: 'Research: taking notes', tags: 'notes research', cursive: true, hand: ['key words'], comp: ['notes'], j: ['Take notes on an animal from a book: five key facts in your own words.'] },
  { t: 'Informative report: organizing facts', tags: 'report informative', cursive: true, hand: ['habitat'], comp: ['informative', 'headings'] },
  { t: 'Informative report: conclusion', tags: 'report informative', cursive: true, hand: ['To sum up'], comp: ['informative', 'paragraph'], j: ['Write a report about your animal from your notes, with a conclusion.'] },
  { t: 'A friendly letter', tags: 'letter', cursive: true, hand: ['Dear friend,'], comp: ['letter'], j: ['Write a friendly letter to a pen pal about your school.'] },
  { t: 'A business letter', tags: 'letter', cursive: true, hand: ['Sincerely,'], comp: ['letter'], j: ['Write a business letter to a zoo asking a question about an animal.'] },
  { t: 'Revise: details and order', tags: 'revise', cursive: true, hand: ['revise'], comp: ['revise'] },
  { t: 'Edit and publish', tags: 'edit publish', cursive: true, hand: ['publish'], comp: ['edit'], j: ['Choose your best piece so far and copy it neatly as a final draft.'] },
  { t: 'Poetry: haiku', tags: 'poem poetry', cursive: true, hand: ['still pond'], comp: ['poetry'], j: ['Write a haiku about something in nature: 3 lines.'] },
  { t: 'Descriptive writing: senses', tags: 'description', cursive: true, hand: ['crunchy leaves'], comp: ['description'], j: ['Describe a place you love using all five senses.'] },
  { t: 'Summarizing a story', tags: 'summary', cursive: true, hand: ['in short'], comp: ['summary'], j: ['Summarize a story you read this week in three sentences.'] },
  { t: 'Research: using sources', tags: 'research notes', cursive: true, hand: ['source'], comp: ['notes', 'cite'] },
  { t: 'Narrative: a family memory', tags: 'narrative', cursive: true, hand: ['Grandpa said'], comp: ['narrative', 'dialogue'], j: ['Write about a favorite memory with your family.'] },
  { t: 'Opinion: book review', tags: 'opinion', cursive: true, hand: ['I recommend'], comp: ['opinion'], j: ['Write a book review. Would you recommend it? Why?'] },
  { t: 'Informative: a hero\'s life', tags: 'informative report', cursive: true, hand: ['was born in'], comp: ['informative', 'notes'], j: ['Write about the life of a hero of the faith or of history.'] },
  { t: 'Punctuating dialogue', tags: 'dialogue', cursive: true, hand: ['she asked'], comp: ['dialogue', 'edit'] },
  { t: 'Paragraph practice', tags: 'paragraph', cursive: true, hand: ['Finally'], comp: ['paragraph', 'transitions'], j: ['Write a paragraph explaining why we should be kind.'] },
  { t: 'A letter to a missionary', tags: 'letter', cursive: true, hand: ['praying for you'], comp: ['letter'], j: ['Write a letter to a missionary. Ask questions and share how you pray.'] },
  { t: 'Revise: word choice', tags: 'revise', cursive: true, hand: ['marvelous'], comp: ['wordChoice', 'revise'] },
  { t: 'Poetry: a psalm of praise', tags: 'poem poetry', cursive: true, hand: ['Praise the Lord'], comp: ['poetry'], j: ['Write your own psalm thanking God for three things.'] },
  { t: 'Cursive Scripture copywork', tags: 'cursive sentence', cursive: true, hand: ['The Lord is good', 'Love one another'], how: HAND_HOW.fluency },
  { t: 'Research report: an animal', tags: 'report research', cursive: true, hand: ['Facts'], comp: ['informative', 'notes', 'headings'], j: ['Write a research report about a new animal, with an introduction, facts, and a conclusion.'] },
  { t: 'Editing someone\'s work', tags: 'edit', cursive: true, hand: ['proofread'], comp: ['edit'] },
  { t: 'Publish my best piece', tags: 'edit publish revise', cursive: true, hand: ['final draft'], comp: ['revise', 'edit'], j: ['Choose your favorite piece this year. Revise it and write the final copy.'] },
  { t: '3rd grade writing review', tags: 'paragraph opinion report letter', cursive: true, hand: ['Well done'], comp: ['paragraph', 'opinion', 'informative', 'letter', 'dialogue'], j: ['Write about the most important thing you learned this year.'] },
];

const G4: Spec[] = [
  { t: 'Cursive fluency: posture and pace', tags: 'cursive', cursive: true, hand: ['Be still', 'and know', 'that I am God.'], how: HAND_HOW.fluency },
  { t: 'Narrative: a strong hook', tags: 'narrative', cursive: true, hand: ['Suddenly'], comp: ['narrative'], j: ['Begin a story with a hook that makes readers want more.'] },
  { t: 'Narrative: descriptive details', tags: 'narrative descriptive', cursive: true, hand: ['glistening'], comp: ['description', 'narrative'], j: ['Write a scene from a story that shows how a character feels without naming the feeling.'] },
  { t: 'Narrative: dialogue and pacing', tags: 'narrative', cursive: true, hand: ['he whispered'], comp: ['dialogue', 'narrative'] },
  { t: 'Narrative: multi-paragraph story', tags: 'narrative', cursive: true, hand: ['The next morning'], comp: ['narrative', 'paragraph'], j: ['Write a three-paragraph story about a lost treasure.'] },
  { t: 'Opinion: organizing reasons', tags: 'opinion', cursive: true, hand: ['First reason'], comp: ['opinion', 'persuasive'], j: ['Should kids have homework on weekends? Organize three reasons.'] },
  { t: 'Opinion essay', tags: 'opinion essay', cursive: true, hand: ['I am convinced'], comp: ['persuasive', 'essay'], j: ['Write an opinion essay: Is it better to live in the city or the country?'] },
  { t: 'Informative: introduction', tags: 'informative essay', cursive: true, hand: ['Did you know'], comp: ['informative', 'essay'] },
  { t: 'Informative: headings and facts', tags: 'informative report', cursive: true, hand: ['Habitat', 'Diet'], comp: ['headings', 'informative'], j: ['Write an informative piece about volcanoes using two headings.'] },
  { t: 'Summaries', tags: 'summary', cursive: true, hand: ['To summarize'], comp: ['summary'], j: ['Summarize a chapter or article you read this week.'] },
  { t: 'Research: questions and notes', tags: 'research notes', cursive: true, hand: ['source'], comp: ['notes'], j: ['Choose a state. Write five questions about it and notes that answer them.'] },
  { t: 'Research report with sources', tags: 'research report', cursive: true, hand: ['According to'], comp: ['cite', 'informative'], j: ['Write a report on your state and list your sources.'] },
  { t: 'Revise: word choice', tags: 'revise word choice', cursive: true, hand: ['vivid verbs'], comp: ['wordChoice', 'revise'] },
  { t: 'Edit: grammar and mechanics', tags: 'edit', cursive: true, hand: ['proofread'], comp: ['edit'] },
  { t: 'Poetry: imagery', tags: 'poem poetry', cursive: true, hand: ['silver moon'], comp: ['poetry', 'description'], j: ['Write a poem about the sky at night full of imagery.'] },
  { t: 'Responding to Scripture', tags: 'scripture psalm', cursive: true, hand: ['The Lord is my', 'shepherd'], comp: ['testimony'], j: ['Read Psalm 23. Write what it means and how it helps you.'] },
  { t: 'Letters: friendly and formal', tags: 'letter', cursive: true, hand: ['Respectfully,'], comp: ['letter'], j: ['Write a formal letter to your mayor about something in your town.'] },
  { t: 'Cursive copywork: Psalm 100', tags: 'cursive', cursive: true, hand: ['Make a joyful', 'noise', 'Serve the Lord'], how: HAND_HOW.fluency },
  { t: 'Compare and contrast', tags: 'informative', cursive: true, hand: ['similarly', 'however'], comp: ['compare'], j: ['Compare two animals: how are they alike and different?'] },
  { t: 'Descriptive essay: a place', tags: 'descriptive', cursive: true, hand: ['in the distance'], comp: ['description', 'paragraph'], j: ['Describe your favorite place in three paragraphs.'] },
  { t: 'Persuasive: answering the other side', tags: 'opinion persuasive', cursive: true, hand: ['Some may say'], comp: ['persuasive'], j: ['Persuade your family to try a new activity. Answer one objection.'] },
  { t: 'Biography', tags: 'informative report', cursive: true, hand: ['was born'], comp: ['informative', 'notes'], j: ['Write a short biography of a missionary or inventor.'] },
  { t: 'Narrative: a historical story', tags: 'narrative', cursive: true, hand: ['In 1776'], comp: ['narrative', 'dialogue'], j: ['Write a story as if you lived during the American Revolution.'] },
  { t: 'Summaries of nonfiction', tags: 'summary', cursive: true, hand: ['main ideas'], comp: ['summary'] },
  { t: 'Poetry: Psalms and parallelism', tags: 'poetry psalm', cursive: true, hand: ['Bless the Lord'], comp: ['poetry'], j: ['Write four lines of praise where each second line echoes the first, like a psalm.'] },
  { t: 'Revise a draft', tags: 'revise', cursive: true, hand: ['stronger'], comp: ['revise', 'wordChoice'] },
  { t: 'Informative essay', tags: 'informative essay', cursive: true, hand: ['To conclude'], comp: ['essay', 'informative'], j: ['Write an informative essay on how the water cycle works.'] },
  { t: 'Cursive copywork: the Beatitudes', tags: 'cursive', cursive: true, hand: ['Blessed are', 'the meek', 'pure in heart'], how: HAND_HOW.fluency },
  { t: 'Opinion: book review', tags: 'opinion', cursive: true, hand: ['I recommend'], comp: ['opinion'], j: ['Review a book you read: summary, opinion, and recommendation.'] },
  { t: 'Research: notes into paragraphs', tags: 'research', cursive: true, hand: ['in my own words'], comp: ['notes', 'paragraph'] },
  { t: 'Narrative: a testimony', tags: 'narrative testimony', cursive: true, hand: ['God helped me'], comp: ['testimony', 'narrative'], j: ['Write about a time you saw God help you or your family.'] },
  { t: 'Editing for publishing', tags: 'edit', cursive: true, hand: ['final copy'], comp: ['edit'] },
  { t: 'Poetry: free verse', tags: 'poetry', cursive: true, hand: ['wind whispers'], comp: ['poetry'], j: ['Write a free-verse poem about something you are thankful for.'] },
  { t: 'Persuasive letter', tags: 'persuasive letter', cursive: true, hand: ['I urge you'], comp: ['persuasive', 'letter'], j: ['Write a persuasive letter to your principal suggesting an improvement.'] },
  { t: 'Publishing my best work', tags: 'revise edit', cursive: true, hand: ['published'], comp: ['revise', 'edit'], j: ['Choose your best piece this year and write the final copy.'] },
  { t: '4th grade writing review', tags: 'narrative opinion informative research', cursive: true, hand: ['Well written'], comp: ['narrative', 'persuasive', 'informative', 'summary'], j: ['Write about how your writing has grown this year.'] },
];

const G5: Spec[] = [
  { t: 'Cursive fluency and speed', tags: 'cursive', cursive: true, hand: ['Trust in', 'the Lord', 'with all', 'thine heart'], how: HAND_HOW.fluency },
  { t: 'The five-paragraph essay', tags: 'five-paragraph essay', cursive: true, hand: ['Introduction'], comp: ['essay'] },
  { t: 'Writing a thesis', tags: 'essay', cursive: true, hand: ['My thesis'], comp: ['essay'], j: ['Write three thesis statements on topics you care about.'] },
  { t: 'Body paragraphs', tags: 'essay', cursive: true, hand: ['Furthermore'], comp: ['essay', 'paragraph', 'transitions'] },
  { t: 'Introductions and conclusions', tags: 'essay', cursive: true, hand: ['In conclusion'], comp: ['essay'], j: ['Write a five-paragraph essay: Why is reading important?'] },
  { t: 'Persuasive writing: claims and evidence', tags: 'persuasive argument', cursive: true, hand: ['Evidence shows'], comp: ['persuasive'] },
  { t: 'Persuasive essay', tags: 'persuasive essay', cursive: true, hand: ['Therefore'], comp: ['persuasive', 'essay'], j: ['Write a persuasive essay: Should students wear uniforms?'] },
  { t: 'Counterarguments', tags: 'persuasive argument', cursive: true, hand: ['Others argue'], comp: ['persuasive'] },
  { t: 'Narrative: pacing', tags: 'narrative', cursive: true, hand: ['Moments later'], comp: ['narrative'], j: ['Write a story that slows down at the most exciting moment.'] },
  { t: 'Narrative: dialogue that reveals character', tags: 'narrative dialogue', cursive: true, hand: ['she muttered'], comp: ['dialogue', 'wordChoice'] },
  { t: 'Narrative: a complete short story', tags: 'narrative', cursive: true, hand: ['The End'], comp: ['narrative', 'description'], j: ['Write a short story with a problem, rising action, climax, and resolution.'] },
  { t: 'Research: finding good sources', tags: 'research', cursive: true, hand: ['reliable sources'], comp: ['notes', 'cite'] },
  { t: 'Research: citing sources', tags: 'research cite', cursive: true, hand: ['Works Cited'], comp: ['cite'] },
  { t: 'Research report', tags: 'research report', cursive: true, hand: ['According to'], comp: ['cite', 'informative', 'headings'], j: ['Write a research report on a scientist of faith. Cite two sources.'] },
  { t: 'Compare and contrast essay', tags: 'compare', cursive: true, hand: ['on the other', 'hand'], comp: ['compare', 'essay'], j: ['Compare and contrast two Bible characters.'] },
  { t: 'Summary and response', tags: 'summary', cursive: true, hand: ['The author', 'argues'], comp: ['summary'], j: ['Summarize an article, then write your response to it.'] },
  { t: 'Revise independently', tags: 'revise', cursive: true, hand: ['revision'], comp: ['revise', 'wordChoice'] },
  { t: 'Edit independently', tags: 'edit', cursive: true, hand: ['proofread', 'carefully'], comp: ['edit'] },
  { t: 'Cursive copywork: Romans 12', tags: 'cursive', cursive: true, hand: ['Be not overcome', 'of evil'], how: HAND_HOW.fluency },
  { t: 'Testimony writing', tags: 'testimony', cursive: true, hand: ['God is faithful'], comp: ['testimony'], j: ['Write your testimony: how you came to know Jesus or how He is working in your life.'] },
  { t: 'Devotional writing', tags: 'devotional', cursive: true, hand: ['Thy word', 'is a lamp'], comp: ['testimony'], j: ['Choose a verse. Write what it says, what it means, and how you will live it.'] },
  { t: 'Descriptive writing: setting', tags: 'narrative description', cursive: true, hand: ['dim and dusty'], comp: ['description'], j: ['Describe the setting of a story you would like to write.'] },
  { t: 'Informative: explaining a process', tags: 'informative essay', cursive: true, hand: ['Step by step'], comp: ['informative', 'transitions'], j: ['Explain how a bill becomes a law, step by step.'] },
  { t: 'Persuasive speech', tags: 'persuasive', cursive: true, hand: ['Friends and', 'family'], comp: ['persuasive'], j: ['Write a short speech persuading your class to help a charity.'] },
  { t: 'Poetry: figurative language', tags: 'poetry', cursive: true, hand: ['like a lion'], comp: ['poetry', 'description'], j: ['Write a poem with a simile, a metaphor, and personification.'] },
  { t: 'Letters to leaders', tags: 'persuasive letter', cursive: true, hand: ['Dear Senator'], comp: ['letter', 'persuasive'], j: ['Write a respectful letter to a leader about an issue you care about.'] },
  { t: 'Research: notes to outline', tags: 'research', cursive: true, hand: ['Outline'], comp: ['notes', 'essay'] },
  { t: 'Historical narrative', tags: 'narrative', cursive: true, hand: ['In 1941'], comp: ['narrative', 'dialogue'], j: ['Write a story set during a time you studied in history.'] },
  { t: 'Compare two texts', tags: 'compare', cursive: true, hand: ['Both authors'], comp: ['compare', 'summary'] },
  { t: 'Cursive copywork: 1 Corinthians 13', tags: 'cursive', cursive: true, hand: ['Love is patient', 'love is kind'], how: HAND_HOW.fluency },
  { t: 'Essay under time', tags: 'essay', cursive: true, hand: ['Plan', 'write', 'check'], comp: ['essay'], j: ['In one sitting, write a short essay: What makes a good friend?'] },
  { t: 'Revise for voice and word choice', tags: 'revise', cursive: true, hand: ['voice'], comp: ['wordChoice', 'revise'] },
  { t: 'Editing checklist', tags: 'edit', cursive: true, hand: ['checklist'], comp: ['edit'] },
  { t: 'A letter to my future self', tags: 'narrative letter', cursive: true, hand: ['Dear future me'], comp: ['letter', 'testimony'], j: ['Write a letter to yourself to open at high school graduation.'] },
  { t: 'Publishing a portfolio piece', tags: 'revise edit', cursive: true, hand: ['final draft'], comp: ['revise', 'edit'], j: ['Revise and write the final copy of your best essay this year.'] },
  { t: '5th grade writing review', tags: 'essay persuasive narrative research', cursive: true, hand: ['Soli Deo Gloria'], comp: ['essay', 'persuasive', 'narrative', 'cite'], j: ['Write about what writing well means to you and how you will keep growing.'] },
];

export const WRITING_WEEKS: Record<Grade, Week[]> = { 0: K.map(week), 1: G1.map(week), 2: G2.map(week), 3: G3.map(week), 4: G4.map(week), 5: G5.map(week) };
export const writingCourse = (g: Grade): Course => yearCourse('writing', g, 'Writing', `wr${g}`, WRITING_WEEKS[g]);
