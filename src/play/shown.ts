import type { Item } from '../core/types';

/** What the screen shows. A word the child must spell, build or find is never printed: it is heard. */
export function shownText(it: Item): string {
  const any = it as any;
  const text: string = any.read ?? any.say ?? '';
  if (any.read) return text;
  let target: string | undefined;
  if (it.k === 'tiles' && it.joiner === '' && it.answer.every(a => /^[a-z]+$/i.test(a))) target = it.answer.join('');
  if (it.k === 'choice') {
    const a = it.choices[it.answer]?.text;
    if (a && /^[A-Za-z'-]+$/.test(a) && /\b(spell|spelled|find|build|tap|pick|point to|show me)\b/i.test(text)) target = a;
  }
  if (!target || target.length < 2) return text;
  const esc = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const whole = new RegExp(`["“]?\\b${esc}\\b["”]?`, 'gi');
  if (!whole.test(text)) return text;
  return text
    .replace(new RegExp(`\\b(the word|spell|build|find)\\s+["“]?${esc}\\b["”]?`, 'gi'), (_m, v: string) => (/^the word$/i.test(v) ? 'the word you hear' : `${v} the word you hear`))
    .replace(whole, '🔊');
}
