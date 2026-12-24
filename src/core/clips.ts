// How a spoken line is cut into Jessica's recorded clips.
// A line is said sentence by sentence. A sentence is one clip when it was recorded whole; a sentence
// with numbers or the child's name in it is said as pieces: the words around them, then each number
// or the name as its own clip. That way every math problem and every name can be said in Jessica's
// voice without recording every combination.

export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
export function lineId(text: string) {
  const str = normalize(text);
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numberWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numberWords(n % 100) : '');
  if (n < 1000000) return numberWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numberWords(n % 1000) : '');
  return String(n);
}
const plural = (w: string) => (/(x|s|ch|sh)$/.test(w) ? w + 'es' : w.replace(/y$/, 'ie') + 's');

/** A clip: `key` names the recording, `text` is what Jessica reads for it. */
export type Clip = { key: string; text: string };

const NUM = /(\d+(?:s\b)?)/;
const isPunct = (s: string) => !/[A-Za-z0-9]/.test(s);

// Pictures inside a spoken line are said as words; any other emoji is left out.
const EMOJI_SAY: Record<string, string> = {
  '🐱': 'cat', '📦': 'box', '🐦': 'bird', '🌳': 'tree', '⚽': 'ball', '🪑': 'chair', '🍎': 'apple', '🧺': 'basket',
  '🐶': 'dog', '🏠': 'house', '⭐': 'star', '🌙': 'moon', '🐟': 'fish', '🪣': 'bucket',
};
const EMOJI = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})?|\p{Emoji_Modifier})*/gu;
// Math written with symbols is said in words: "1/4 ÷ 3 = ?" -> "1 fourth divided by 3 equals what?"
const DEN: Record<string, [string, string]> = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
export const mathWords = (t: string) => !/\d/.test(t) ? t : t
  .replace(/\b(\d+)\/(\d+)\b/g, (m, a, b) => (DEN[b] ? `${a} ${DEN[b][a === '1' ? 0 : 1]}` : `${a} over ${b}`))
  .replace(/\s*÷\s*/g, ' divided by ').replace(/\s*×\s*/g, ' times ')
  .replace(/(\d)\s*[−–]\s*(?=\d)/g, '$1 minus ').replace(/(\d)\s*\+\s*(?=\d)/g, '$1 plus ')
  .replace(/\s*\+\s*\?$/, ' plus what number?').replace(/\s*=\s*\?/g, ' equals what?').replace(/(\d)\s*=\s*/g, '$1 equals ')
  .replace(/\s\+\s/g, ' plus ').replace(/\s[−–]\s/g, ' minus ');
export const spokenText = (text: string) => normalize(mathWords(text).replace(EMOJI, e => EMOJI_SAY[e.replace(/\uFE0F/g, '')] ?? '')
  .replace(/_{2,}/g, 'blank').replace(/([.?!])\1+/g, '$1').replace(/\.{2,}/g, '.'));

/** Split into sentences, never inside a quotation. */
export function sentences(text: string) {
  const t = spokenText(text), out: string[] = [];
  let cur = '', inQ = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]; cur += ch;
    if (ch === '"' || ch === '\u201C' || ch === '\u201D') inQ = ch === '\u201C' ? true : ch === '\u201D' ? false : !inQ;
    const end = /[.?!]/.test(ch) || ((ch === '"' || ch === '\u201D') && /[.?!]/.test(t[i - 1] ?? ''));
    const title = ch === '.' && /(?:^|[\s"“(])(?:Mr|Mrs|Ms|Dr|St)\.$/.test(cur);   // "Mr. Gray" is one breath, not two sentences
    if (end && !title && !inQ && t[i + 1] === ' ' && /["\u201CA-Z0-9]/.test(t[i + 2] ?? '')) { out.push(cur.trim()); cur = ''; i++; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** The pieces of one sentence that has numbers (and/or the name token `\u0001`) in it. */
function pieces(s: string, nameKey?: string): Clip[] {
  const out: Clip[] = [];
  for (const part of s.split(new RegExp(NUM.source + '|(\\u0001)'))) {
    if (part == null) continue;
    const p = part.trim();
    if (p === '\u0001') { if (nameKey) out.push({ key: 'name:' + nameKey.toLowerCase(), text: nameKey + '!' }); continue; }
    if (!p || isPunct(p)) continue;
    const m = /^(\d+)(s?)$/.exec(p);
    if (m) { const w = numberWords(+m[1]); const t = m[2] ? plural(w) : w; out.push({ key: 'n:' + t, text: t }); continue; }
    const frag = p.replace(/^[,;:]\s*/, '');
    if (frag && !isPunct(frag)) out.push({ key: 'f:' + frag, text: frag });
  }
  return out;
}

/** The clips that say `text`. `whole(s)` tells whether a sentence was recorded whole. */
export function planClips(text: string, whole: (s: string) => boolean, childName?: string): Clip[] {
  const out: Clip[] = [];
  const name = childName?.trim();
  for (let s of sentences(text)) {
    if (whole(s)) { out.push({ key: s, text: s }); continue; }
    if (name) s = s.replace(new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), '\u0001');
    if (/\d/.test(s) || s.includes('\u0001')) out.push(...pieces(s, name));
    else out.push({ key: s, text: s });
  }
  return out;
}
