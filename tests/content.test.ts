// Run: npx tsx tests/content.test.ts  (every line Jessica is asked to say has a clip)
import { VOICE_IDS } from '../src/voiceIds';
import { WRITE_LEVELS, SPELL_LEVELS, PUZZLE_LEVELS, HUNT_LEVELS, DRAW_LEVELS2, letterKey } from '../src/data/more';
import { picKey } from '../src/data/pictures';
import { wordKey, rimeKey } from '../src/data/phonics';
import { glyph } from '../src/draw/letters';
import { BIBLE_LEVELS, blankKey } from '../src/data/bible';
import { MATH2_LEVELS } from '../src/data/math2';
import { PHONICS_LEVELS } from '../src/data/phonics';
import { letterKey as lk } from '../src/data/more';
const miss = new Set<string>();
const need = (k: string) => { if (!VOICE_IDS[k]) miss.add(k); };
for (let r = 0; r < 40; r++) {
  WRITE_LEVELS.forEach(l => l.make().forEach(i => { need(i.voice); i.text.split('').forEach(c => { if (!glyph(c)) miss.add('glyph ' + c); }); }));
  SPELL_LEVELS.forEach(l => l.make().forEach(i => { need(i.voice); i.tiles.forEach(t => need(letterKey(t))); }));
  PUZZLE_LEVELS.forEach(l => l.make().forEach(i => { need(i.voice); if (i.type === 'order') need('o_was_' + (i.answer + 1)); if (i.type === 'pattern' && !i.choices.includes(i.answer)) miss.add('answer not offered'); }));
  HUNT_LEVELS.forEach(l => l.make().forEach(i => { need(i.voice); if (i.type === 'pics') i.cards.forEach(c => need(picKey(c.name))); else { need(rimeKey(i.fam.rime)); i.cards.forEach(c => need(wordKey(c))); } }));
}
PHONICS_LEVELS.forEach(l => l.families.forEach(f => { need(rimeKey(f.rime)); f.words.forEach(w => need(wordKey(w))); }));
for (let r = 0; r < 40; r++) {
  BIBLE_LEVELS.forEach(l => l.make().forEach(i => {
    if (i.type === 'fill') { need(i.v.voice); need(i.v.gapVoice); i.choices.forEach(c => need(blankKey(c))); }
    else if (i.type === 'ref') { need('bi_ref'); need(i.v.textVoice); i.choices.forEach(c => need(c.refVoice)); }
    else if (i.type === 'next') { need('bi_next'); need(i.v.voice); i.choices.forEach(c => { need(c.voice); need(lk(c.letter)); }); if (!i.choices.some(c => c.letter.charCodeAt(0) === i.v.letter.charCodeAt(0) + 1)) miss.add('next answer missing'); }
    else if (i.type === 'order') { need(i.v.voice); i.v.partKeys.forEach(need); }
    else if (i.type === 'abc') { need(i.v.voice); i.choices.forEach(c => need(lk(c))); }
    else if (i.type === 'story') { need(i.s.intro); need('bi_drag'); need('bi_notthere'); i.s.steps.forEach(st => { need(st.voice); need(st.tellVoice); }); }
    else if (i.type === 'sfill') { need('bi_sfill'); need(i.s.blank.gapVoice); i.choices.forEach(c => need(blankKey(c))); if (!new RegExp(`\\b${i.s.blank.word}\\b`).test(i.s.steps[i.s.blank.step].cap)) miss.add('blank not in caption ' + i.s.name); }
    else { need(i.q.voice); need(i.q.aKey); i.q.wKeys.forEach(need); }
  }));
  MATH2_LEVELS.forEach(l => l.make().forEach(i => { i.voice.forEach(need); i.say.flat().forEach(need); if (i.answer < 0) miss.add('bad answer ' + i.key); }));
}
['bi_intro'].forEach(need);
import('../src/data/levels').then(({ HEART_WORDS, heartKey, READ_LEVELS }) => { HEART_WORDS.forEach(h => need(heartKey(h.word))); READ_LEVELS.forEach(l => l.words.forEach(i => { if (i < 0) miss.add('bad heart word in ' + l.name); })); });
for (const L of [WRITE_LEVELS, SPELL_LEVELS, PUZZLE_LEVELS, HUNT_LEVELS, DRAW_LEVELS2, BIBLE_LEVELS, PHONICS_LEVELS]) if (L.length !== (L === (BIBLE_LEVELS as any) ? 25 : 20)) miss.add('level count ' + L.length);
DRAW_LEVELS2.forEach(l => l.missions.forEach(m => m.steps.forEach(s => need(s.voice))));
['d2_listen_all', 'd2_wrong_color', 'd2_wrong_place', 'd2_wrong_size', 'd2_wrong_count', 'hu_all', 'hu_not', 'he_find', 's_spell', 's_oops', 'w_again', 'w_neat', 'w_start', 'o_front', 'h_write', 'h_spell', 'h_puzzle', 'h_hunt', 'g_again', 'd_perfect', 'd_retry', 'd_listen'].forEach(need);
setTimeout(() => console.log(miss.size ? 'MISSING: ' + [...miss].join(', ') : 'all voice lines present'), 500);
