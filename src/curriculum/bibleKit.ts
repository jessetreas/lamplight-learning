// Shared building blocks for the Bible course. Memory verses are King James Version (public domain).
// Stories and passages are retold in our own words.
import { Item, mc, one, pick, shuffle } from '../core/types';

export const spokenRef = (ref: string) =>
  ref.replace(/^1 /, 'First ').replace(/^2 /, 'Second ').replace(/^3 /, 'Third ')
    .replace(/(\d+):(\d+)-(\d+)/, '$1, verses $2 through $3').replace(/(\d+):(\d+)/, '$1, verse $2');

export type MV = { ref: string; text: string; key: string };  // key = the word to leave out
export const mv = (ref: string, text: string, key: string): MV => ({ ref, text, key });

const gap = (text: string, word: string) => text.replace(new RegExp(`\\b${word}\\b`), '_____');
const gapSay = (text: string, word: string) => text.replace(new RegExp(`\\b${word}\\b`), 'blank');

/** Listen to the verse with one word left out and pick it. */
export function verseFill(v: MV, pool: MV[], hard = false): Item {
  const wrong = hard
    ? pick(pool.filter(x => x.key.toLowerCase() !== v.key.toLowerCase()).map(x => x.key), 3)
    : pick(pool.filter(x => x.key.toLowerCase() !== v.key.toLowerCase()).map(x => x.key), 2);
  return mc(`${gapSay(v.text, v.key)}. Which word is missing?`, v.key, wrong, { visual: { v: 'verse', text: gap(v.text, v.key), ref: v.ref } });
}
/** Put the verse's phrases in order (kindergarten to 2nd grade). */
export function verseOrder(v: MV): Item {
  const parts = splitVerse(v.text);
  return { k: 'tiles', say: `Put the verse in order. ${v.text}`, answer: parts, tiles: shuffle(parts), joiner: ' ', hear: v.text, read: v.ref };
}
function splitVerse(t: string): string[] {
  const bits = t.split(/(?<=[,;:.!?])\s+/).filter(Boolean);
  if (bits.length >= 3 && bits.length <= 5) return bits;
  const w = t.split(' '), n = Math.min(4, Math.max(2, Math.ceil(w.length / 4)));
  const size = Math.ceil(w.length / n);
  return Array.from({ length: n }, (_, i) => w.slice(i * size, (i + 1) * size).join(' ')).filter(Boolean);
}
/** Hear the verse, pick where it is found. */
export function verseRef(v: MV, pool: MV[]): Item {
  const book = (r: string) => r.replace(/\s\d+:.*/, '');
  const wrong = pick(pool.filter(x => book(x.ref) !== book(v.ref)).map(x => x.ref), 3);
  return mc(`${v.text}. Where is this verse found?`, v.ref, wrong, { visual: { v: 'verse', text: v.text } });
}
/** Read the start of a verse, pick how it ends (3rd grade and up). */
export function verseFinish(v: MV, pool: MV[]): Item {
  const words = v.text.split(' ');
  const cut = Math.max(3, Math.floor(words.length / 2));
  const start = words.slice(0, cut).join(' '), end = words.slice(cut).join(' ');
  const ends = pool.filter(x => x.ref !== v.ref).map(x => { const w = x.text.split(' '); return w.slice(Math.floor(w.length / 2)).join(' '); });
  return mc(`Finish the verse. ${start}...`, end, pick(ends, 3), { visual: { v: 'verse', text: start + ' ...', ref: v.ref } });
}
export const verseSet = (vs: MV[], pool: MV[], grade: number): Item[] => {
  if (grade <= 2) return shuffle([...vs.map(v => verseFill(v, pool)), ...pick(vs, Math.min(3, vs.length)).map(verseOrder), ...pick(vs, 2).map(v => verseRef(v, pool))]);
  return shuffle([...vs.map(v => verseFill(v, pool, true)), ...vs.map(v => verseFinish(v, pool)), ...pick(vs, 2).map(v => verseRef(v, pool))]);
};

/* ---------- stories (kindergarten to 2nd grade) ---------- */
export type Q = [string, string, string[], string?];  // question, answer, wrong answers, why
export type St = { title: string; steps: [string, string, string][]; qs: Q[] };
export const qItem = (q: Q, extra: object = {}): Item => mc(q[0], q[1], q[2], { why: q[3], ...extra });
export const storyBlock = (s: St): Item[] => [{ k: 'story', title: s.title, steps: s.steps.map(([e, cap, tell]) => ({ e, cap, tell })) }, ...s.qs.map(q => qItem(q))];

/* ---------- passages (3rd grade and up) ---------- */
export type Pa = { id: string; title: string; ref: string; text: string; qs: Q[] };
export const passageBlock = (p: Pa): Item[] => [
  { k: 'passage', id: p.id, title: p.title, text: p.text, ref: p.ref, say: true },
  ...p.qs.map(q => qItem(q, { passage: p.id })),
];
export const facts = (qs: Q[], n = 8): Item[] => pick(qs, n).map(q => qItem(q));

/* ---------- books of the Bible ---------- */
export const OT = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi'];
export const NT = ['Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'];
export const DIVISIONS: [string, string[]][] = [
  ['Law', OT.slice(0, 5)], ['History', OT.slice(5, 17)], ['Poetry', OT.slice(17, 22)], ['Major Prophets', OT.slice(22, 27)], ['Minor Prophets', OT.slice(27)],
  ['Gospels', NT.slice(0, 4)], ['History (Acts)', ['Acts']], ["Paul's Letters", NT.slice(5, 18)], ['General Letters', NT.slice(18, 26)], ['Prophecy', ['Revelation']],
];
const say = (b: string) => b.replace(/^1 /, 'First ').replace(/^2 /, 'Second ').replace(/^3 /, 'Third ');
/** Which book comes next? */
export function bookNext(list: string[], upto = list.length): Item {
  const i = Math.floor(Math.random() * (Math.min(upto, list.length) - 1));
  const a = list[i], b = list[i + 1];
  return mc(`Which book comes after ${say(a)}?`, b, pick(list.filter(x => x !== b && x !== a).slice(0, upto + 3), 3), { read: `${a}, ?` });
}
export function bookBefore(list: string[], upto = list.length): Item {
  const i = 1 + Math.floor(Math.random() * (Math.min(upto, list.length) - 1));
  const a = list[i], b = list[i - 1];
  return mc(`Which book comes right before ${say(a)}?`, b, pick(list.filter(x => x !== b && x !== a).slice(0, upto + 3), 3), { read: `?, ${a}` });
}
export function bookTestament(): Item {
  const ot = Math.random() < 0.5, b = one(ot ? OT : NT);
  return mc(`Is ${say(b)} in the Old Testament or the New Testament?`, ot ? 'Old Testament' : 'New Testament', [ot ? 'New Testament' : 'Old Testament']);
}
export function bookDivision(): Item {
  const [name, books] = one(DIVISIONS), b = one(books);
  return mc(`${say(b)} belongs to which group of books?`, name, pick(DIVISIONS.map(d => d[0]).filter(n => n !== name), 3));
}
export function bookTiles(list: string[], start: number, n: number): Item {
  const ans = list.slice(start, start + n);
  return { k: 'tiles', say: 'Put these books of the Bible in order.', answer: ans, tiles: shuffle(ans), joiner: ', ' };
}
