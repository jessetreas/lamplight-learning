// Picture words for the sound hunts. Emoji are drawn by the iPad itself.
// `s` is the first letter, and every word starts with that letter's usual sound.
export type Pic = { name: string; e: string; s: string; t?: string[] };
const L = (s: string, ...xs: [string, string][]) => xs.map(([name, e]) => ({ name, e, s } as Pic));
export const PICS: Pic[] = [
  ...L('m', ['monkey', '🐒'], ['moon', '🌙'], ['mouse', '🐭'], ['milk', '🥛'], ['mushroom', '🍄'], ['map', '🗺️']),
  ...L('s', ['sun', '☀️'], ['sock', '🧦'], ['snake', '🐍'], ['star', '⭐'], ['seal', '🦭'], ['spoon', '🥄'], ['sandwich', '🥪']),
  ...L('t', ['tiger', '🐯'], ['tooth', '🦷'], ['tree', '🌳'], ['turtle', '🐢'], ['tent', '⛺'], ['tomato', '🍅'], ['taco', '🌮']),
  ...L('p', ['pig', '🐷'], ['pizza', '🍕'], ['pear', '🍐'], ['penguin', '🐧'], ['pumpkin', '🎃'], ['panda', '🐼'], ['popcorn', '🍿'], ['peach', '🍑']),
  ...L('b', ['ball', '⚽'], ['bee', '🐝'], ['bus', '🚌'], ['banana', '🍌'], ['bear', '🐻'], ['bed', '🛏️'], ['bird', '🐦'], ['book', '📖']),
  ...L('d', ['dog', '🐶'], ['duck', '🦆'], ['door', '🚪'], ['dolphin', '🐬'], ['drum', '🥁'], ['donut', '🍩'], ['dinosaur', '🦕']),
  ...L('f', ['fish', '🐟'], ['frog', '🐸'], ['fox', '🦊'], ['fire', '🔥'], ['fork', '🍴'], ['feather', '🪶'], ['flower', '🌸']),
  ...L('h', ['hat', '🎩'], ['horse', '🐴'], ['house', '🏠'], ['heart', '❤️'], ['hamburger', '🍔'], ['hammer', '🔨'], ['helicopter', '🚁']),
  ...L('l', ['lion', '🦁'], ['lemon', '🍋'], ['leaf', '🍃'], ['ladybug', '🐞'], ['lollipop', '🍭'], ['lock', '🔒']),
  ...L('g', ['goat', '🐐'], ['gift', '🎁'], ['grapes', '🍇'], ['guitar', '🎸'], ['gorilla', '🦍'], ['ghost', '👻']),
  ...L('n', ['nest', '🪺'], ['nose', '👃'], ['nut', '🥜'], ['noodles', '🍜']),
  ...L('r', ['rabbit', '🐰'], ['rainbow', '🌈'], ['rocket', '🚀'], ['ring', '💍'], ['robot', '🤖'], ['rose', '🌹'], ['rooster', '🐓']),
  ...L('k', ['kite', '🪁'], ['key', '🔑'], ['kangaroo', '🦘'], ['koala', '🐨']),
  ...L('c', ['cat', '🐱'], ['car', '🚗'], ['cake', '🎂'], ['cow', '🐮'], ['carrot', '🥕']),
  ...L('w', ['whale', '🐳'], ['watermelon', '🍉'], ['worm', '🪱'], ['watch', '⌚'], ['wolf', '🐺'], ['web', '🕸️']),
  ...L('j', ['jellyfish', '🪼'], ['jar', '🫙'], ['juice', '🧃'], ['jeans', '👖']),
  ...L('v', ['violin', '🎻'], ['volcano', '🌋'], ['van', '🚐'], ['vest', '🦺']),
  ...L('a', ['apple', '🍎'], ['ant', '🐜'], ['alligator', '🐊'], ['axe', '🪓']),
  ...L('e', ['egg', '🥚'], ['elephant', '🐘'], ['envelope', '✉️']),
  ...L('o', ['octopus', '🐙'], ['otter', '🦦'], ['ox', '🐂']),
  ...L('y', ['yo-yo', '🪀'], ['yarn', '🧶']),
  // two-letter sounds (sh, ch, th): these do not count as S, C or T pictures
  ...L('sh', ['ship', '🚢'], ['shell', '🐚'], ['sheep', '🐑'], ['shoe', '👟'], ['shirt', '👕'], ['shark', '🦈']),
  ...L('ch', ['chair', '🪑'], ['cheese', '🧀'], ['chick', '🐤'], ['cherries', '🍒'], ['chocolate', '🍫']),
  ...L('th', ['thumb', '👍'], ['thermometer', '🌡️'], ['thread', '🧵']),
  // more blend pictures
  ...L('t', ['truck', '🚚'], ['train', '🚂'], ['trumpet', '🎺']),
  ...L('s', ['snail', '🐌'], ['snowman', '⛄'], ['stop sign', '🛑'], ['strawberry', '🍓']),
  ...L('f', ['flag', '🚩'], ['flamingo', '🦩'], ['fries', '🍟']),
  ...L('b', ['blueberries', '🫐'], ['bridge', '🌉'], ['broccoli', '🥦'], ['bread', '🍞']),
  ...L('g', ['grasshopper', '🦗'], ['glasses', '👓'], ['globe', '🌎']),
  ...L('c', ['crab', '🦀'], ['crown', '👑'], ['clock', '🕰️'], ['cloud', '☁️']),
  ...L('p', ['plate', '🍽️'], ['plane', '✈️'], ['pretzel', '🥨']),
];
// Blends: a picture can also be found by its first two sounds
const BLENDS: Record<string, string[]> = {
  tr: ['tree', 'truck', 'train', 'trumpet'], st: ['star', 'stop sign', 'strawberry'], sn: ['snake', 'snail', 'snowman'],
  fr: ['frog', 'fries'], fl: ['flower', 'flag', 'flamingo'], bl: ['blueberries'], br: ['bridge', 'broccoli', 'bread'],
  gr: ['grapes', 'grasshopper'], gl: ['glasses', 'globe'], cr: ['crab', 'crown'], cl: ['clock', 'cloud'],
  pl: ['plate', 'plane'], pr: ['pretzel'], dr: ['drum'], sp: ['spoon'],
};
for (const [b, names] of Object.entries(BLENDS)) for (const n of names) { const p = PICS.find(x => x.name === n); if (p) (p.t ??= []).push(b); }
export const hasSound = (p: Pic, snd: string) => p.s === snd || !!p.t?.includes(snd);
export const picKey = (name: string) => 'pic_' + name.replace(/[^a-z]/gi, '').toLowerCase();
/** Letters that make the same first sound never appear as each other's wrong answers. */
export const SAME_SOUND: Record<string, string> = { c: 'k', k: 'c' };
