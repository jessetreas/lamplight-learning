// Shared shapes for the whole curriculum.
//
// Every lesson is a list of Items. An Item is one thing the child does (answer a question,
// spell a word, trace a letter). Everything a voice says is plain text: the voice layer finds
// the recording for that exact text, so content is written once, in words, and recorded later.

export type Grade = 0 | 1 | 2 | 3 | 4 | 5;           // 0 = kindergarten
export const GRADES: Grade[] = [0, 1, 2, 3, 4, 5];
export const gradeName = (g: Grade) => (g === 0 ? 'Kindergarten' : ['', '1st', '2nd', '3rd', '4th', '5th'][g] + ' Grade');
export const gradeShort = (g: Grade) => (g === 0 ? 'K' : String(g));

export type SubjectId = 'bible' | 'phonics' | 'reading' | 'spelling' | 'language' | 'math' | 'writing' | 'science' | 'history';

/** Something to show above a question. */
export type Visual =
  | { v: 'emoji'; items: string[]; size?: number }                       // a row/grid of pictures
  | { v: 'count'; e: string; n: number }                                 // n of one picture, to count
  | { v: 'tenframe'; n: number }
  | { v: 'tally'; n: number }                                            // tally marks in groups of five
  | { v: 'blocks'; hundreds: number; tens: number; ones: number }        // base-ten blocks
  | { v: 'clock'; h: number; m: number }
  | { v: 'coins'; coins: ('p' | 'n' | 'd' | 'q' | 'h')[] }
  | { v: 'fraction'; num: number; den: number; shape: 'pie' | 'bar' }
  | { v: 'array'; rows: number; cols: number; e?: string }
  | { v: 'numberline'; from: number; to: number; step: number; mark?: number; jumps?: number[]; labels?: string[] }
  | { v: 'position'; a: string; b: string; where: 'above' | 'below' | 'beside' | 'inside' | 'behind' }   // a picture placed by another
  | { v: 'bars'; labels: string[]; values: number[]; title: string }     // bar graph
  | { v: 'shape'; shape: string }                                        // a named 2D/3D shape
  | { v: 'big'; text: string; font?: 'read' | 'round' | 'math' }         // a big word, number or expression
  | { v: 'vertical'; top: string; bottom: string; op: string }           // a written-out column problem
  | { v: 'ruler'; length: number; unit: 'in' | 'cm' }
  | { v: 'verse'; text: string; ref?: string }
  | { v: 'image'; key: string };

export type Choice = { text?: string; visual?: Visual; say?: string };

export type Item =
  /** Pick the right answer. Grids of 2-4. */
  | { k: 'choice'; say: string; read?: string; visual?: Visual; choices: Choice[]; answer: number; why?: string; passage?: string }
  /** Type a number on the keypad. */
  | { k: 'number'; say: string; read?: string; visual?: Visual; answer: number | string; why?: string; unit?: string }
  /** Tap tiles into slots in order (spelling, building words, putting a sentence together). */
  | { k: 'tiles'; say: string; read?: string; visual?: Visual; answer: string[]; tiles: string[]; joiner?: string; hear?: string }
  /** Read a word or sentence out loud. */
  | { k: 'speak'; word: string; sentence?: string; soundsLike?: string[] }
  /** Trace or write letters, numbers or words. */
  | { k: 'write'; text: string; mode: 'trace' | 'fade' | 'free'; say: string; cursive?: boolean; /** show the model to copy above the lines in free mode */ show?: boolean }
  /** Write freely on lined paper (pen or keyboard). Saved to the child's portfolio for grown-ups; not marked wrong. */
  | { k: 'journal'; prompt: string; say: string; lines?: number; minWords?: number; ideas?: string[]; cursive?: boolean }
  /** Tap every card that fits. */
  | { k: 'hunt'; say: string; label: string; cards: { e: string; name: string; yes: boolean }[] }
  /** Listen, then drag pictures into the order they happened (kindergarten to 2nd grade only). */
  | { k: 'story'; title: string; steps: { e: string; cap: string; tell: string }[] }
  /** Follow spoken drawing directions. */
  | { k: 'draw'; mission: any }
  /** A short narrated lesson: the guide walks through an example, one step per tap. Not scored. */
  | { k: 'teach'; title: string; steps: { text: string; visual?: Visual }[] }
  /** Read a passage, then answer the questions after it (they carry passage: id). */
  | { k: 'passage'; id: string; title: string; text: string; say?: boolean; ref?: string };

export type Level = { id: string; title: string; make: () => Item[]; week?: number; day?: number };
export type Unit = { id: string; title: string; levels: Level[] };
export type Course = { id: string; subject: SubjectId; grade: Grade; title: string; units: Unit[] };

export const SUBJECTS: Record<SubjectId, { name: string; emoji: string; color: string }> = {
  bible: { name: 'Bible', emoji: '📖', color: '#b0763c' },
  phonics: { name: 'Phonics', emoji: '🔤', color: '#ef6aa2' },
  reading: { name: 'Reading', emoji: '📚', color: '#8a63e8' },
  spelling: { name: 'Spelling', emoji: '✏️', color: '#2fa6d8' },
  language: { name: 'Language', emoji: '📝', color: '#e0713c' },
  math: { name: 'Math', emoji: '🔢', color: '#33b56f' },
  writing: { name: 'Writing', emoji: '🖍️', color: '#d35fd0' },
  science: { name: 'Science', emoji: '🔬', color: '#16a5a0' },
  history: { name: 'Heritage', emoji: '🗺️', color: '#c9533f' },
};

/* ---------- small helpers used by every generator ---------- */
export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const shuffle = <T,>(a: readonly T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const pick = <T,>(a: readonly T[], n: number): T[] => shuffle(a).slice(0, n);
export const one = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

/** A multiple-choice item from a right answer and wrong ones; the order is shuffled. */
export function mc(say: string, right: string, wrong: string[], extra: Partial<Extract<Item, { k: 'choice' }>> = {}): Item {
  const opts = shuffle([right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 3)]);
  return { k: 'choice', say, choices: opts.map(t => ({ text: t })), answer: opts.indexOf(right), ...extra };
}
/** Same, with number answers and close wrong numbers made up automatically. */
export function mcNum(say: string, ans: number, extra: Partial<Extract<Item, { k: 'choice' }>> = {}, spread = 3): Item {
  const near = new Set<number>();
  const tries = shuffle([1, -1, 2, -2, 10, -10, spread, -spread, 3, -3]);
  for (const d of tries) { const v = ans + d; if (v >= 0 && v !== ans) near.add(v); if (near.size >= 3) break; }
  return mc(say, String(ans), [...near].map(String), extra);
}
