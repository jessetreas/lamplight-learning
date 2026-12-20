// Science and history weeks: a narrated lesson (teach card) with a picture for each fact,
// then questions. Day 1 teaches and checks, day 2 practices, day 3 reads the lesson as a passage.
import { Item, Visual, pick, shuffle } from '../core/types';
import { Q, qItem } from './bibleKit';
import { Day, Week } from './year';

export type Topic = { title: string; emoji: string; facts: string[]; qs: Q[]; verse?: string };
/** title, emoji, facts, questions, optional verse tie-in */
export const T = (title: string, emoji: string, facts: string[], qs: Q[], verse?: string): Topic => ({ title, emoji, facts, qs, verse });

export function topicWeek(t: Topic, subject: 'science' | 'history', asPassage: boolean): Week {
  const pic = (i: number): Visual => ({ v: 'emoji', items: [t.emoji], size: 110 - i * 4 });
  const teach: Item = { k: 'teach', title: t.title, steps: [...t.facts.map((f, i) => ({ text: f, visual: pic(i) })), ...(t.verse ? [{ text: t.verse }] : [])] };
  const id = `${subject}-${t.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const qs = () => shuffle(t.qs.map(q => qItem(q)));
  return {
    title: t.title, tags: [subject],
    days: [t.title, `Practice: ${t.title}`, `Read about it: ${t.title}`],
    make: (d: Day) => {
      if (d === 1) return [teach, ...pick(qs(), 3)];
      if (d === 2) return qs();
      // older grades read the lesson as a passage; younger ones hear it again
      return !asPassage ? [teach, ...qs()] : [{ k: 'passage', id, title: t.title, text: t.facts.join(' ') + (t.verse ? ' ' + t.verse : ''), say: true }, ...t.qs.map(q => qItem(q, { passage: id }))];
    },
  };
}
