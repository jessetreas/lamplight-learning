// Plays every station of every course many times and checks each generated item.
// Catches the kinds of bugs Whitlee's Game had: an answer that isn't among the choices,
// the same choice twice, NaN or "undefined" in text, empty levels, and courses short of a full year.
import { Course, Item } from '../src/core/types';
import { ALL_COURSES } from '../src/curriculum';
import { glyph } from '../src/draw/letters';
import { cursiveSupports } from '../src/draw/cursive';

const RUNS = Number(process.env.RUNS ?? 25);
let fails = 0, items = 0;
const bad = (c: Course, lv: string, msg: string, it?: unknown) => {
  fails++;
  if (fails <= 60) console.log(`✗ ${c.id} ${lv}: ${msg}${it ? '  ' + JSON.stringify(it).slice(0, 220) : ''}`);
};
const textOf = (it: Item): string[] => {
  const t: string[] = [];
  const add = (x: unknown) => { if (typeof x === 'string') t.push(x); };
  for (const [k, v] of Object.entries(it)) {
    if (k === 'visual' && v) for (const x of Object.values(v as object)) add(x);
    else if (Array.isArray(v)) v.forEach(x => (typeof x === 'object' && x ? Object.values(x).forEach(add) : add(x)));
    else add(v);
  }
  return t;
};

for (const c of ALL_COURSES) {
  const levels = c.units.flatMap(u => u.levels);
  const weeks = new Set(levels.map(l => (l as any).week).filter(Boolean));
  if (weeks.size && weeks.size < 36) bad(c, '-', `only ${weeks.size} weeks`);
  if (levels.length < 180) bad(c, '-', `only ${levels.length} stations (needs 180)`);
  const ids = new Set<string>();
  for (const lv of levels) {
    if (ids.has(lv.id)) bad(c, lv.id, 'duplicate level id'); ids.add(lv.id);
    for (let r = 0; r < RUNS; r++) {
      let list: Item[];
      try { list = lv.make(); } catch (e) { bad(c, lv.id, 'make() threw ' + (e as Error).message); break; }
      if (!list.length) { bad(c, lv.id, 'no items'); break; }
      for (const it of list) {
        items++;
        for (const s of textOf(it)) if (/NaN|undefined|null|\[object/.test(s)) { bad(c, lv.id, 'bad text', s); break; }
        if (it.k === 'choice') {
          if (it.choices.length < 2) bad(c, lv.id, 'fewer than 2 choices', it);
          if (it.answer < 0 || it.answer >= it.choices.length) bad(c, lv.id, 'answer out of range', it);
          const keys = it.choices.map(ch => (ch.text ?? JSON.stringify(ch.visual)).trim());
          if (new Set(keys).size !== keys.length) bad(c, lv.id, 'duplicate choices', it.choices);
          if (!it.say.trim()) bad(c, lv.id, 'empty question');
        } else if (it.k === 'number') {
          if (typeof it.answer === 'number' && !Number.isFinite(it.answer)) bad(c, lv.id, 'non-finite answer', it);
          if (typeof it.answer === 'number' && Math.abs(it.answer - Math.round(it.answer * 100) / 100) > 1e-9) bad(c, lv.id, 'answer has too many decimals', it);
        } else if (it.k === 'tiles') {
          if (!it.answer.length) bad(c, lv.id, 'empty tiles answer');
          const pool = [...it.tiles];
          for (const a of it.answer) { const i = pool.indexOf(a); if (i < 0) { bad(c, lv.id, 'answer tile missing', it); break; } pool.splice(i, 1); }
        } else if (it.k === 'write') {
          if (!it.text.trim() || !it.say.trim()) bad(c, lv.id, 'empty writing item', it);
          if (it.cursive ? !cursiveSupports(it.text) : [...it.text].some(ch => ch !== ' ' && !glyph(ch))) bad(c, lv.id, 'writing has a letter with no strokes', it);
          // print: one cell per letter must fit the lines; long sentences belong in cursive or the journal
          if (!it.cursive && it.text.length > 14) bad(c, lv.id, 'print line too long to write', it.text);
          if (it.cursive && it.text.length > 26) bad(c, lv.id, 'cursive line too long to write', it.text);
          if (it.mode === 'free' && !it.cursive && /[^A-Za-z0-9 ]/.test(it.text)) bad(c, lv.id, 'free print with marks', it.text);
        } else if (it.k === 'journal') {
          if (!it.prompt.trim() || !it.say.trim()) bad(c, lv.id, 'empty journal prompt', it);
        } else if (it.k === 'hunt') {
          if (!it.cards.some(x => x.yes)) bad(c, lv.id, 'hunt with nothing to find', it);
        }
        if ('passage' in it && (it as any).passage && !list.some(p => p.k === 'passage' && p.id === (it as any).passage)) bad(c, lv.id, 'question points at a missing passage');
      }
    }
  }
}
console.log(`${ALL_COURSES.length} courses, ${items} items checked, ${fails} problems`);
if (fails) process.exit(1);
