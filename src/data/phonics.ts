// Word families, in the order BJU Press Focus on Fives (K5) teaches them, lessons 83-108
// (second semester). Her lessons focus on the END chunk: hump = h + ump.
// Levels 11-20 finish the year: long vowels (L111-135), bossy r (L136-145), special vowels (L146-155).

export type Family = { rime: string; say: string; words: string[] };
export type PhonicsLevel = { name: string; lesson: string; families: Family[] };

export const PHONICS_LEVELS: PhonicsLevel[] = [
  { name: '-and -end -ond', lesson: 'Lesson 83', families: [
    { rime: 'and', say: 'and', words: ['hand', 'sand', 'land', 'band'] },
    { rime: 'end', say: 'end', words: ['bend', 'send', 'mend', 'lend'] },
    { rime: 'ond', say: 'awnd', words: ['pond', 'bond', 'fond', 'blond'] },
  ] },
  { name: '-ant -ent -int', lesson: 'Lesson 83', families: [
    { rime: 'ant', say: 'ant', words: ['ant', 'pant', 'plant', 'slant'] },
    { rime: 'ent', say: 'ent', words: ['tent', 'bent', 'went', 'dent'] },
    { rime: 'int', say: 'int', words: ['hint', 'mint', 'lint', 'print'] },
  ] },
  { name: '-amp -imp -ump', lesson: 'Lesson 84', families: [
    { rime: 'amp', say: 'amp', words: ['camp', 'lamp', 'ramp', 'stamp'] },
    { rime: 'imp', say: 'imp', words: ['limp', 'blimp', 'chimp', 'shrimp'] },
    { rime: 'ump', say: 'ump', words: ['bump', 'hump', 'jump', 'pump'] },
  ] },
  { name: '-ast -est -ist -ust', lesson: 'Lesson 88', families: [
    { rime: 'ast', say: 'ast', words: ['fast', 'last', 'past', 'cast'] },
    { rime: 'est', say: 'est', words: ['nest', 'best', 'vest', 'rest'] },
    { rime: 'ist', say: 'ist', words: ['fist', 'list', 'mist', 'twist'] },
    { rime: 'ust', say: 'ust', words: ['dust', 'must', 'rust', 'just'] },
  ] },
  { name: '-ask -elf -elp -elt', lesson: 'Lessons 88-89', families: [
    { rime: 'ask', say: 'ask', words: ['ask', 'mask', 'task', 'flask'] },
    { rime: 'esk', say: 'esk', words: ['desk'] },
    { rime: 'elf', say: 'elf', words: ['elf', 'self', 'shelf'] },
    { rime: 'elp', say: 'elp', words: ['help', 'yelp', 'kelp'] },
    { rime: 'elt', say: 'elt', words: ['belt', 'felt', 'melt'] },
    { rime: 'eld', say: 'eld', words: ['held', 'weld'] },
    { rime: 'ilk', say: 'ilk', words: ['milk', 'silk'] },
  ] },
  { name: '-act -eft -ept -ext', lesson: 'Lesson 93', families: [
    { rime: 'act', say: 'act', words: ['act', 'fact', 'pact', 'tact'] },
    { rime: 'eft', say: 'eft', words: ['left', 'theft'] },
    { rime: 'ept', say: 'ept', words: ['kept', 'slept', 'wept', 'crept'] },
    { rime: 'ext', say: 'ext', words: ['next', 'text'] },
  ] },
  { name: '-ish -ash -osh', lesson: 'Lesson 97', families: [
    { rime: 'ish', say: 'ish', words: ['dish', 'fish', 'wish', 'swish'] },
    { rime: 'ash', say: 'ash', words: ['cash', 'dash', 'mash', 'splash'] },
    { rime: 'osh', say: 'awsh', words: ['gosh', 'slosh'] },
  ] },
  { name: '-ich -uch -atch -otch', lesson: 'Lesson 99', families: [
    { rime: 'ich', say: 'itch', words: ['rich', 'which'] },
    { rime: 'uch', say: 'utch', words: ['much', 'such'] },
    { rime: 'atch', say: 'atch', words: ['catch', 'hatch', 'match', 'patch'] },
    { rime: 'otch', say: 'otch', words: ['notch', 'blotch'] },
  ] },
  { name: '-ath -eth -ith -inch', lesson: 'Lessons 102-104', families: [
    { rime: 'ath', say: 'ath', words: ['bath', 'math', 'path'] },
    { rime: 'eth', say: 'eth', words: ['Beth'] },
    { rime: 'ith', say: 'ith', words: ['with'] },
    { rime: 'inch', say: 'inch', words: ['inch', 'pinch', 'finch', 'winch'] },
  ] },
  { name: '-ing -ank -ink -unk', lesson: 'Lessons 106-108', families: [
    { rime: 'ing', say: 'ing', words: ['king', 'ring', 'sing', 'wing'] },
    { rime: 'ank', say: 'ank', words: ['bank', 'tank', 'drank', 'thank'] },
    { rime: 'ink', say: 'ink', words: ['pink', 'sink', 'wink', 'drink'] },
    { rime: 'unk', say: 'unk', words: ['bunk', 'junk', 'skunk', 'trunk'] },
  ] },
  // ----- second half of the year (lessons 111-155): long vowels, vowel teams, bossy r, special vowels -----
  { name: 'Silent e: cake, game', lesson: 'Lessons 111-112', families: [
    { rime: 'ake', say: 'ayk', words: ['cake', 'bake', 'lake', 'snake'] },
    { rime: 'ame', say: 'aim', words: ['game', 'name', 'same', 'came'] },
    { rime: 'ate', say: 'ate', words: ['gate', 'late', 'plate', 'skate'] },
    { rime: 'ave', say: 'ayv', words: ['cave', 'gave', 'wave', 'save'] },
  ] },
  { name: 'Silent e: cape, made', lesson: 'Lessons 113-115', families: [
    { rime: 'ape', say: 'ape', words: ['cape', 'tape', 'grape', 'shape'] },
    { rime: 'ade', say: 'aid', words: ['made', 'fade', 'shade', 'grade'] },
    { rime: 'ale', say: 'ail', words: ['tale', 'sale', 'whale', 'pale'] },
  ] },
  { name: 'Silent e: bike, kite', lesson: 'Lessons 116-117', families: [
    { rime: 'ide', say: 'eyed', words: ['hide', 'ride', 'side', 'slide'] },
    { rime: 'ike', say: 'ike', words: ['bike', 'hike', 'like', 'spike'] },
    { rime: 'ime', say: "I'm", words: ['time', 'lime', 'dime', 'chime'] },
    { rime: 'ite', say: 'ite, like kite', words: ['kite', 'bite', 'white', 'spite'] },
  ] },
  { name: 'Silent e: nine, bone', lesson: 'Lessons 117-118', families: [
    { rime: 'ine', say: 'ine, like nine', words: ['line', 'pine', 'mine', 'nine'] },
    { rime: 'oke', say: 'oak', words: ['joke', 'poke', 'smoke', 'broke'] },
    { rime: 'ole', say: 'ole, like hole', words: ['hole', 'pole', 'mole', 'stole'] },
    { rime: 'one', say: 'own', words: ['bone', 'cone', 'stone', 'zone'] },
  ] },
  { name: 'Silent e: rope, cute', lesson: 'Lessons 119-120', families: [
    { rime: 'ope', say: 'ope, like rope', words: ['rope', 'hope', 'slope', 'scope'] },
    { rime: 'ose', say: 'ose, like nose', words: ['nose', 'rose', 'hose', 'close'] },
    { rime: 'une', say: 'oon', words: ['tune', 'dune', 'prune'] },
    { rime: 'ute', say: 'oot', words: ['cute', 'mute', 'flute'] },
  ] },
  { name: 'ai ay ee ea: rain, tree', lesson: 'Lessons 121-125', families: [
    { rime: 'ail', say: 'ale', words: ['mail', 'tail', 'snail', 'pail'] },
    { rime: 'ain', say: 'ain, like rain', words: ['rain', 'train', 'chain', 'brain'] },
    { rime: 'ay', say: 'ay', words: ['day', 'play', 'say', 'tray'] },
    { rime: 'ee', say: 'ee', words: ['bee', 'see', 'tree', 'three'] },
    { rime: 'eat', say: 'eat', words: ['seat', 'meat', 'heat', 'treat'] },
  ] },
  { name: 'oa ow y igh: boat, night', lesson: 'Lessons 126-135', families: [
    { rime: 'oat', say: 'oat', words: ['boat', 'coat', 'goat', 'float'] },
    { rime: 'ow', say: 'oh', words: ['snow', 'grow', 'slow', 'blow'] },
    { rime: 'y', say: 'eye', words: ['my', 'fly', 'cry', 'sky'] },
    { rime: 'ight', say: 'ite, like night', words: ['light', 'night', 'right', 'might'] },
  ] },
  { name: 'Bossy r: car, corn', lesson: 'Lessons 136-140', families: [
    { rime: 'ar', say: 'are', words: ['car', 'far', 'star', 'jar'] },
    { rime: 'ark', say: 'ark', words: ['park', 'dark', 'shark', 'bark'] },
    { rime: 'ore', say: 'or', words: ['more', 'store', 'shore', 'core'] },
    { rime: 'orn', say: 'orn, like corn', words: ['corn', 'horn', 'born', 'thorn'] },
  ] },
  { name: 'Bossy r: bird, turn', lesson: 'Lessons 141-145', families: [
    { rime: 'ird', say: 'ird, like bird', words: ['bird', 'third'] },
    { rime: 'irl', say: 'earl', words: ['girl', 'swirl', 'twirl'] },
    { rime: 'irt', say: 'irt, like dirt', words: ['dirt', 'shirt', 'skirt'] },
    { rime: 'urn', say: 'earn', words: ['turn', 'burn', 'churn'] },
    { rime: 'ur', say: 'er', words: ['fur', 'blur', 'spur'] },
  ] },
  { name: 'oo ow oi aw: moon, boy', lesson: 'Lessons 146-155', families: [
    { rime: 'oon', say: 'oon', words: ['moon', 'spoon', 'noon', 'soon'] },
    { rime: 'ook', say: 'ook, like book', words: ['book', 'look', 'cook', 'hook'] },
    { rime: 'own', say: 'own, like town', words: ['town', 'gown', 'crown', 'clown'] },
    { rime: 'out', say: 'out', words: ['shout', 'scout', 'trout', 'spout'] },
    { rime: 'oy', say: 'oy', words: ['boy', 'toy', 'joy'] },
    { rime: 'aw', say: 'aw', words: ['saw', 'paw', 'jaw', 'claw'] },
    { rime: 'all', say: 'all', words: ['ball', 'tall', 'wall', 'fall'] },
  ] },
];

/** The beginning part of a word in a family: "jump" in -ump -> "j"; "ask" -> "". */
export const onsetOf = (word: string, rime: string) => word.toLowerCase().slice(0, word.length - rime.length);
export const wordKey = (w: string) => 'pw_' + w.toLowerCase();
export const rimeKey = (r: string) => 'pr_' + r;
