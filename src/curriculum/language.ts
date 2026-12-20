// Language (grammar, usage and mechanics), kindergarten to 5th grade.
// Generators draw on banks of sentences and words; each grade's 36 weeks follow a classic
// Christian-school sequence: sentences and capitals, parts of speech, tenses, punctuation,
// then clauses, phrases, diagramming ideas and figurative language.
import { Course, Grade, Item, mc, one, pick, shuffle } from '../core/types';
import { Day, Week, yearCourse } from './year';

/* ---------- word and sentence banks ---------- */
const PEOPLE = ['girl', 'boy', 'teacher', 'farmer', 'doctor', 'baby', 'pastor', 'mother', 'father', 'sister', 'brother', 'grandma', 'pilot', 'baker'];
const PLACES = ['park', 'school', 'church', 'farm', 'store', 'beach', 'kitchen', 'library', 'zoo', 'city', 'garden', 'forest'];
const THINGS = ['ball', 'book', 'apple', 'chair', 'truck', 'cup', 'kite', 'Bible', 'pencil', 'bike', 'shoe', 'clock'];
const ANIMALS = ['dog', 'cat', 'horse', 'bird', 'fish', 'lion', 'frog', 'sheep', 'duck', 'bear'];
const NOUNS = [...PEOPLE, ...PLACES, ...THINGS, ...ANIMALS];
const PROPER: [string, string][] = [['Sam', 'boy'], ['Grace', 'girl'], ['Texas', 'state'], ['Monday', 'day'], ['June', 'month'], ['Rex', 'dog'], ['Mississippi River', 'river'], ['Dr. Lee', 'doctor'], ['Bethlehem', 'town'], ['Christmas', 'holiday']];
const VERBS: [string, string, string][] = [['run', 'runs', 'ran'], ['jump', 'jumps', 'jumped'], ['sing', 'sings', 'sang'], ['eat', 'eats', 'ate'], ['swim', 'swims', 'swam'], ['play', 'plays', 'played'], ['read', 'reads', 'read'], ['draw', 'draws', 'drew'], ['bake', 'bakes', 'baked'], ['climb', 'climbs', 'climbed'], ['write', 'writes', 'wrote'], ['pray', 'prays', 'prayed'], ['help', 'helps', 'helped'], ['fly', 'flies', 'flew'], ['sleep', 'sleeps', 'slept'], ['give', 'gives', 'gave'], ['find', 'finds', 'found'], ['go', 'goes', 'went'], ['see', 'sees', 'saw'], ['make', 'makes', 'made']];
const ADJ = ['big', 'small', 'red', 'happy', 'soft', 'tall', 'cold', 'shiny', 'brave', 'kind', 'loud', 'green', 'fluffy', 'quiet', 'bright'];
const COMPARE: [string, string, string][] = [['tall', 'taller', 'tallest'], ['big', 'bigger', 'biggest'], ['happy', 'happier', 'happiest'], ['fast', 'faster', 'fastest'], ['good', 'better', 'best'], ['bad', 'worse', 'worst'], ['small', 'smaller', 'smallest'], ['funny', 'funnier', 'funniest']];
const ADV = ['quickly', 'slowly', 'quietly', 'loudly', 'gently', 'happily', 'carefully', 'yesterday', 'soon', 'outside', 'there', 'always'];
const PREP = ['in', 'on', 'under', 'over', 'behind', 'beside', 'across', 'through', 'near', 'after', 'before', 'with'];
const OPP: [string, string][] = [['hot', 'cold'], ['up', 'down'], ['big', 'little'], ['happy', 'sad'], ['fast', 'slow'], ['open', 'closed'], ['day', 'night'], ['wet', 'dry'], ['full', 'empty'], ['early', 'late'], ['push', 'pull'], ['in', 'out']];
const SYN: [string, string][] = [['big', 'large'], ['little', 'small'], ['happy', 'glad'], ['shout', 'yell'], ['begin', 'start'], ['quick', 'fast'], ['look', 'see'], ['close', 'shut'], ['gift', 'present'], ['sick', 'ill'], ['jump', 'leap'], ['smart', 'wise']];
const HOMO: [string, string, string, string][] = [['to', 'two', 'I have ___ pets.', 'two'], ['their', 'there', 'Put the book over ___.', 'there'], ['see', 'sea', 'Fish swim in the ___.', 'sea'], ['right', 'write', 'Please ___ your name.', 'write'], ['hear', 'here', 'Come over ___.', 'here'], ['knew', 'new', 'I got ___ shoes.', 'new'], ['its', "it's", "___ raining outside.", "it's"], ['your', "you're", "___ my best friend.", "you're"], ['ate', 'eight', 'Spiders have ___ legs.', 'eight'], ['blue', 'blew', 'The wind ___ hard.', 'blew']];
type S = { s: string; v: string; r: string; past?: string };
const SENT: S[] = [
  { s: 'The dog', v: 'ran', r: 'across the yard' }, { s: 'My sister', v: 'reads', r: 'a book every night' }, { s: 'God', v: 'made', r: 'the stars' },
  { s: 'The children', v: 'sang', r: 'at church' }, { s: 'Grandpa', v: 'planted', r: 'tomatoes in the garden' }, { s: 'A little bird', v: 'built', r: 'a nest' },
  { s: 'The farmer', v: 'fed', r: 'the cows' }, { s: 'We', v: 'pray', r: 'before dinner' }, { s: 'The baby', v: 'laughed', r: 'at the puppy' },
  { s: 'Our class', v: 'visited', r: 'the zoo' }, { s: 'The wind', v: 'blew', r: 'the leaves away' }, { s: 'Dad', v: 'fixed', r: 'the bike' },
  { s: 'The kittens', v: 'sleep', r: 'in a basket' }, { s: 'Noah', v: 'built', r: 'a big ark' }, { s: 'The sun', v: 'rises', r: 'in the east' },
  { s: 'Mom', v: 'baked', r: 'bread for the neighbors' }, { s: 'The boys', v: 'played', r: 'baseball after school' }, { s: 'A rainbow', v: 'appeared', r: 'in the sky' },
];
const sentence = (x: S) => `${x.s} ${x.v} ${x.r}.`;

/* ---------- generators ---------- */
type G = (d: Day) => Item;
const capFirst: G = () => { const x = one(SENT); const good = sentence(x); const bad = good[0].toLowerCase() + good.slice(1); return mc('Which sentence is written correctly?', good, [bad, good.slice(0, -1)]); };
const endMark: G = () => one([
  () => mc('Which mark goes at the end? "Where is my coat"', '?', ['.', '!']), () => mc('Which mark goes at the end? "I love my family"', '.', ['?', '!']),
  () => mc('Which mark goes at the end? "Watch out for the bee"', '!', ['?', '.']), () => mc('Which mark goes at the end? "Can we go to the park"', '?', ['.', '!']),
  () => mc('Which mark goes at the end? "We went to church on Sunday"', '.', ['?', '!']), () => mc('Which mark goes at the end? "Hooray, we won"', '!', ['?', '.']),
])();
const KINDS = ['declarative', 'interrogative', 'exclamatory', 'imperative'];
const KIND_WHY: Record<string, string> = {
  declarative: 'A declarative sentence tells something. It ends with a period.',
  interrogative: 'An interrogative sentence asks a question. It ends with a question mark.',
  exclamatory: 'An exclamatory sentence shows strong feeling. It ends with an exclamation point.',
  imperative: 'An imperative sentence gives a command or makes a request.',
};
const kindOfSentence: G = () => {
  const [text, kind] = one([
    ['Please close the door.', 'imperative'], ['Wash your hands before dinner.', 'imperative'], ['Feed the dog.', 'imperative'],
    ['The sky is blue.', 'declarative'], ['We went to church on Sunday.', 'declarative'], ['My sister has a red bike.', 'declarative'],
    ['Did you feed the fish?', 'interrogative'], ['Where is my coat?', 'interrogative'], ['Can we go to the park?', 'interrogative'],
    ['What a beautiful sunset!', 'exclamatory'], ['Hooray, we won!', 'exclamatory'], ['Watch out for the bee!', 'exclamatory'],
  ] as [string, string][]);
  return mc(`What type of sentence is this? "${text}"`, kind, KINDS.filter(k => k !== kind), { why: KIND_WHY[kind] });
};
const findNoun: G = () => { const n = one(NOUNS); return mc('Which word is a noun (a person, place, or thing)?', n, [one(VERBS)[0], one(ADJ)]); };
const nounKind: G = () => { const [list, kind] = one([[PEOPLE, 'person'], [PLACES, 'place'], [THINGS, 'thing'], [ANIMALS, 'animal']] as [string[], string][]); const w = one(list); return mc(`Is "${w}" a person, place, thing, or animal?`, kind, ['person', 'place', 'thing', 'animal'].filter(k => k !== kind)); };
const findVerb: G = () => { const v = one(VERBS)[0]; return mc('Which word is a verb (an action word)?', v, [one(NOUNS), one(ADJ)]); };
const findVerbInSentence: G = () => { const x = one(SENT); return mc(`What is the verb in this sentence? "${sentence(x)}"`, x.v, [x.s.split(' ').pop()!, x.r.split(' ').pop()!]); };
const findAdj: G = () => { const a = one(ADJ); return mc('Which word is an adjective (it describes)?', a, [one(VERBS)[0], one(NOUNS)]); };
const adjInSentence: G = () => { const a = one(ADJ), n = one(ANIMALS); return mc(`Which word describes the ${n}? "The ${a} ${n} sat by the pond."`, a, ['sat', 'pond']); };
const opposite: G = () => { const [a, b] = one(OPP); return mc(`What is the opposite of ${a}?`, b, pick(OPP.filter(o => o[1] !== b).map(o => o[1]), 2)); };
const synonym: G = () => { const [a, b] = one(SYN); return mc(`Which word means almost the same as ${a}?`, b, pick(OPP.map(o => o[0]).filter(x => x !== a && x !== b), 2)); };
const abcOrder: G = d => { const ws = pick(d === 1 ? ['apple', 'bear', 'cat', 'dog', 'egg', 'fish', 'goat', 'hat'] : NOUNS, 3); const sorted = [...ws].sort(); return { k: 'tiles', say: 'Put these words in ABC order.', answer: sorted, tiles: shuffle(ws), joiner: ', ' }; };
const firstInAbc: G = () => { const ws = pick(NOUNS, 3); const f = [...ws].sort()[0]; return mc('Which word comes first in ABC order?', f, ws.filter(w => w !== f)); };
const plural: G = () => one([
  () => { const n = one(['cat', 'dog', 'book', 'bird', 'tree', 'cup']); return mc(`How do you write more than one ${n}?`, n + 's', [n + 'es', n]); },
  () => { const n = one(['box', 'dish', 'bus', 'fox', 'bench', 'glass']); return mc(`How do you write more than one ${n}?`, n + 'es', [n + 's', n]); },
  () => { const [a, b] = one([['child', 'children'], ['man', 'men'], ['mouse', 'mice'], ['foot', 'feet'], ['tooth', 'teeth'], ['goose', 'geese']]); return mc(`What is the plural of ${a}?`, b, [a + 's', a + 'es']); },
  () => { const [a, b] = one([['baby', 'babies'], ['puppy', 'puppies'], ['city', 'cities'], ['berry', 'berries']]); return mc(`What is the plural of ${a}?`, b, [a + 's', a + 'es']); },
])();
const pastTense: G = () => { const [base, , past] = one(VERBS); return mc(`Yesterday I ___ . Which word fits? (${base})`, past, [base, base + 'ed' === past ? base + 'ing' : base + 'ed'].filter(x => x !== past)); };
const verbAgree: G = () => { const [base, s] = one(VERBS); const n = one(ANIMALS); return mc(`Which word fits? "The ${n} ___ every day."`, s, [base]); };
const pronoun: G = () => one([
  () => mc('Which word can take the place of "Sarah"? "Sarah has a kite."', 'She', ['He', 'They', 'It']),
  () => mc('Which word can take the place of "the boys"? "The boys ran home."', 'They', ['He', 'She', 'It']),
  () => mc('Which word can take the place of "Dad"? "Dad cooks dinner."', 'He', ['She', 'They', 'We']),
  () => mc('Which word can take the place of "the ball"? "The ball rolled away."', 'It', ['She', 'They', 'He']),
  () => mc('Which pronoun fits? "Mom gave the book to ___."', 'me', ['I', 'my']),
  () => mc('Which pronoun fits? "Ben and ___ went fishing."', 'I', ['me', 'myself']),
  () => mc('Which pronoun fits? "That coat is ___."', 'hers', ['her', 'she']),
])();
const contraction: G = () => { const [a, b] = one([['do not', "don't"], ['can not', "can't"], ['it is', "it's"], ['I am', "I'm"], ['we will', "we'll"], ['they are', "they're"], ['is not', "isn't"], ['will not', "won't"], ['should have', "should've"]]); return mc(`What is the contraction for "${a}"?`, b, [a.replace(' ', "'"), b.replace("'", '')]); };
const properCap: G = () => { const [p, kind] = one(PROPER); return mc(`Which ${kind} name is written correctly?`, p, [p.toLowerCase(), p[0].toLowerCase() + p.slice(1)].filter(x => x !== p)); };
const capI: G = () => one([
  () => mc('Which sentence is correct?', 'Mom and I went to the store.', ['Mom and i went to the store.', 'mom and I went to the store.']),
  () => mc('Which sentence is correct?', 'Can I help you?', ['Can i help you?', 'can I help you?']),
  () => mc('Which sentence is correct?', 'Today I read my Bible.', ['Today i read my Bible.', 'today I read my Bible.']),
  () => mc('Which sentence is correct?', 'I like to swim.', ['i like to swim.', 'I like to swim'])
])();
const subjectPart: G = () => { const x = one(SENT); return mc(`What is the naming part (subject) of this sentence? "${sentence(x)}"`, x.s, [`${x.v} ${x.r}`, x.r]); };
const predicatePart: G = () => { const x = one(SENT); return mc(`What is the telling part (predicate) of this sentence? "${sentence(x)}"`, `${x.v} ${x.r}`, [x.s, x.r]); };
const complete: G = () => { const x = one(SENT); return mc('Which is a complete sentence?', sentence(x), [`${x.s}.`, `${x.r[0].toUpperCase()}${x.r.slice(1)}.`]); };
const aOrAn: G = () => { const w = one(['apple', 'egg', 'owl', 'ant', 'umbrella', 'ball', 'dog', 'kite', 'orange', 'hat']); const ans = /^[aeiou]/.test(w) ? 'an' : 'a'; return mc(`Which word goes before "${w}"?`, ans, [ans === 'a' ? 'an' : 'a']); };
const compound: G = () => { const [a, b] = one([['sun', 'shine'], ['rain', 'bow'], ['cup', 'cake'], ['foot', 'ball'], ['bed', 'room'], ['snow', 'man'], ['play', 'ground'], ['tooth', 'brush']]); return mc(`Which two words make "${a + b}"?`, `${a} + ${b}`, [`${a + b[0]} + ${b.slice(1)}`, `${a.slice(0, -1)} + ${a.slice(-1) + b}`]); };
const possessive: G = () => one([
  () => mc('Which shows the toy belongs to the dog?', "the dog's toy", ['the dogs toy', "the dogs' toy"]),
  () => mc('Which shows the coats belong to the girls?', "the girls' coats", ["the girl's coats", 'the girls coats']),
  () => mc('Which shows the books belong to the children?', "the children's books", ["the childrens' books", 'the childrens books']),
])();
const homophone: G = () => { const [a, b, s, ans] = one(HOMO); return mc(`Which word fits? "${s}"`, ans, [ans === a ? b : a]); };
const adverb: G = () => { const a = one(ADV); return mc('Which word is an adverb (tells how, when, or where)?', a, [one(ADJ), one(NOUNS)]); };
const adverbIn: G = () => { const a = one(['quickly', 'slowly', 'quietly', 'carefully', 'happily']), v = one(['walked', 'sang', 'read', 'worked']); return mc(`Which word tells how? "The girl ${v} ${a}."`, a, [v, 'girl']); };
const compareAdj: G = () => { const [a, b, c] = one(COMPARE); return one([() => mc(`Which word compares two things? (${a})`, b, [c, a]), () => mc(`Which word compares three or more things? (${a})`, c, [b, a])])(); };
const prepIn: G = () => { const p = one(['under', 'behind', 'over', 'across', 'near']); return mc(`Which word is the preposition? "The cat hid ${p} the bed."`, p, ['cat', 'hid', 'bed']); };
const commaSeries: G = () => one([
  () => mc('Which sentence uses commas correctly?', 'We packed apples, bread, and cheese.', ['We packed apples bread, and cheese.', 'We packed, apples, bread and, cheese.']),
  () => mc('Which is correct?', 'I saw a cow, a pig, and a goat.', ['I saw a cow a pig, and a goat.', 'I saw, a cow, a pig and a goat.']),
  () => mc('Which is correct?', 'Faith, hope, and love remain.', ['Faith hope, and love remain.', 'Faith, hope and, love remain.'])
])();
const commaDate: G = () => one([
  () => mc('Which date is written correctly?', 'July 4, 1776', ['July, 4 1776', 'July 4 1776,']),
  () => mc('Which date is written correctly?', 'December 25, 2026', ['December, 25 2026', 'December 25 2026']),
  () => mc('Which is correct?', 'On May 3, 2025, we moved.', ['On May 3 2025 we moved.', 'On May, 3 2025, we moved.'])
])();
const commaAddress: G = () => one([
  () => mc('Which place is written correctly?', 'Nashville, Tennessee', ['Nashville Tennessee,', 'Nashville. Tennessee']),
  () => mc('Which is correct?', 'Benton, Kentucky', ['Benton Kentucky,', 'Benton. Kentucky']),
  () => mc('Which is correct?', 'Dallas, Texas', ['Dallas Texas', 'Dallas, texas'])
])();
const quotes: G = () => one([
  () => mc('Which sentence uses quotation marks correctly?', '"Let\'s pray," said Dad.', ['"Let\'s pray, said Dad."', 'Let\'s pray," said Dad.']),
  () => mc('Which is correct?', 'Mom asked, "Are you ready?"', ['Mom asked, "Are you ready"?', 'Mom asked "Are you ready?']),
  () => mc('Which is correct?', '"I can help," said Ben.', ['"I can help" said Ben.', 'I can help, "said Ben."'])
])();
const abbrev: G = () => { const [a, b] = one([['Doctor', 'Dr.'], ['Mister', 'Mr.'], ['Street', 'St.'], ['Monday', 'Mon.'], ['January', 'Jan.'], ['Avenue', 'Ave.']]); return mc(`What is the abbreviation for ${a}?`, b, [b.replace('.', ''), b.toLowerCase()]); };
const prefixMeaning: G = () => { const [w, m, ws] = one([['unhappy', 'not happy', ['happy again', 'very happy']], ['redo', 'do again', ['not do', 'do before']], ['preview', 'see before', ['see again', 'not see']], ['misspell', 'spell wrong', ['spell again', 'spell before']], ['dislike', 'not like', ['like again', 'like a lot']]] as [string, string, string[]][]); return mc(`What does "${w}" mean?`, m, ws); };
const suffixMeaning: G = () => { const [w, m, ws] = one([['helpful', 'full of help', ['without help', 'helping again']], ['fearless', 'without fear', ['full of fear', 'before fear']], ['teacher', 'one who teaches', ['teaching again', 'not teaching']], ['kindness', 'being kind', ['without kindness', 'kind again']], ['readable', 'able to be read', ['read again', 'not read']]] as [string, string, string[]][]); return mc(`What does "${w}" mean?`, m, ws); };
const guideWords: G = () => one([
  () => mc('A dictionary page has the guide words "bake" and "bell". Which word is on that page?', 'bean', ['apple', 'bird', 'cake']),
  () => mc('Guide words "dog" and "dust". Which word is on the page?', 'drum', ['dance', 'egg', 'cat']),
  () => mc('Guide words "sand" and "sock". Which word is on the page?', 'ship', ['salt', 'stop', 'rain']),
  () => mc('Guide words "make" and "mouse". Which word is on the page?', 'milk', ['lamp', 'mud', 'nest'])
])();
const combine: G = () => one([
  () => mc('Which is the best way to join these? "Sam likes pie. Ann likes pie."', 'Sam and Ann like pie.', ['Sam likes pie and Ann.', 'Sam, Ann, likes pie.']),
  () => mc('Join these: "The dog barked. The dog ran."', 'The dog barked and ran.', ['The dog barked the dog ran.', 'Barked and ran the dog.']),
  () => mc('Join these: "We sang. Then we prayed."', 'We sang, and then we prayed.', ['We sang then, we prayed.', 'We sang we prayed.']),
  () => mc('Join these: "The flower is red. The flower is pretty."', 'The flower is red and pretty.', ['The flower is red the flower.', 'Red and pretty is flower.'])
])();
const fragment: G = () => one([() => mc('Which is a fragment (not a complete thought)?', 'Under the big tree.', ['The boys played outside.', 'We sang a hymn.']), () => mc('Which is a run-on sentence?', 'I like dogs they are fun.', ['I like dogs. They are fun.', 'I like dogs because they are fun.'])])();
const conj: G = () => { const [a, b, c] = one([['I wanted to play', 'it was raining', 'but'], ['We can read', 'we can draw', 'or'], ['Mom cooked', 'Dad set the table', 'and'], ['He was tired', 'he went to bed', 'so']]); return mc(`Which word joins these best? "${a}, ___ ${b}."`, c, ['and', 'but', 'or', 'so'].filter(x => x !== c).slice(0, 2)); };
const simile: G = () => one([() => mc('Which sentence has a simile?', 'Her smile was as bright as the sun.', ['Her smile was bright.', 'The sun is bright.']), () => mc('Which sentence has a metaphor?', 'The classroom was a zoo.', ['The classroom was like a zoo.', 'We went to the zoo.']), () => mc('"The wind whispered through the trees" is an example of...', 'personification', ['simile', 'rhyme'])])();
const idiom: G = () => { const [i, m] = one([['It is raining cats and dogs.', 'It is raining very hard.'], ['That test was a piece of cake.', 'The test was easy.'], ['Hold your horses!', 'Wait a minute.'], ['She was all ears.', 'She listened carefully.']]); return mc(`What does this mean? "${i}"`, m, ['Animals are falling.', 'Someone baked a cake.', 'Horses are running.'].filter(x => x !== m).slice(0, 2)); };
const multiMeaning: G = () => { const [w, s, m, o] = one([['bat', 'The bat flew out of the cave.', 'a flying animal', 'a baseball stick'], ['bark', 'The tree bark was rough.', 'the outside of a tree', 'a dog\'s sound'], ['ring', 'Did the phone ring?', 'make a sound', 'jewelry for a finger'], ['light', 'The box is light.', 'not heavy', 'brightness']]); return mc(`What does "${w}" mean here? "${s}"`, m, [o]); };
const helpingVerb: G = () => one([
  () => mc('Which word is a helping verb? "We are going to the lake."', 'are', ['going', 'lake']),
  () => mc('Which is the helping verb? "She has finished her chores."', 'has', ['finished', 'chores']),
  () => mc('Which is the helping verb? "They will sing tonight."', 'will', ['sing', 'tonight']),
  () => mc('Which is the helping verb? "I was reading."', 'was', ['reading', 'I'])
])();
const linking: G = () => one([
  () => mc('Which word is a linking verb? "The soup is hot."', 'is', ['soup', 'hot']),
  () => mc('Which is the linking verb? "The children seem happy."', 'seem', ['children', 'happy']),
  () => mc('Which is the linking verb? "Jesus is Lord."', 'is', ['Jesus', 'Lord']),
  () => mc('Which is the linking verb? "The bread smells good."', 'smells', ['bread', 'good'])
])();
const tenseFuture: G = () => { const [base] = one(VERBS); return mc(`Which shows the future? (${base})`, `will ${base}`, [one(VERBS.filter(v => v[0] === base))[2], base + 'ing']); };
const directObj: G = () => { const [s, v, o] = one([['Kate', 'threw', 'the ball'], ['Dad', 'read', 'a story'], ['The dog', 'chased', 'the cat'], ['We', 'sang', 'a hymn']]); return mc(`What is the direct object? "${s} ${v} ${o}."`, o, [s, v]); };
const prepPhrase: G = () => { const p = one(PREP), x = one(['the table', 'the hill', 'the river', 'the barn']); return mc(`What is the prepositional phrase? "The kids walked ${p} ${x}."`, `${p} ${x}`, ['The kids', 'walked']); };
const compSubj: G = () => one([
  () => mc('Which sentence has a compound subject?', 'Peter and John went to the temple.', ['Peter went to the temple and prayed.', 'Peter went to the temple.']),
  () => mc('Which has a compound subject?', 'Cats and dogs make good pets.', ['Cats purr and sleep.', 'A cat is a pet.']),
  () => mc('Which has a compound subject?', 'Mom and Dad sang a hymn.', ['Mom sang and clapped.', 'Mom sang a hymn.'])
])();
const compPred: G = () => one([
  () => mc('Which sentence has a compound predicate?', 'The children laughed and played.', ['The children and parents laughed.', 'The children laughed.']),
  () => mc('Which has a compound predicate?', 'The bird sang and flew away.', ['The bird and bee flew away.', 'The bird flew away.']),
  () => mc('Which has a compound predicate?', 'We read and prayed.', ['Dad and I read.', 'We read.'])
])();
const interj: G = () => one([
  () => mc('Which word is an interjection?', 'Wow', ['quickly', 'under']),
  () => mc('Which word is an interjection?', 'Oops', ['happy', 'jump']),
  () => mc('Which word is an interjection?', 'Hooray', ['table', 'slowly']),
  () => mc('Which is an interjection?', 'Oh', ['near', 'blue'])
])();
const clause: G = () => one([
  () => mc('Which is a dependent clause (it cannot stand alone)?', 'because it was raining', ['We stayed inside', 'The game was canceled']),
  () => mc('Which is a complex sentence?', 'When the bell rang, we went to lunch.', ['The bell rang, and we went to lunch.', 'The bell rang.']),
  () => mc('Which word starts a dependent clause?', 'although', ['and', 'but']),
])();
const appositive: G = () => one([
  () => mc('Which sentence has an appositive?', 'Paul, a missionary, wrote many letters.', ['Paul wrote many letters.', 'Paul and Silas wrote letters.']),
  () => mc('Which has an appositive?', 'My dog, a beagle, loves to run.', ['My dog loves to run.', 'My dog and cat run.']),
  () => mc('Which has an appositive?', 'Mrs. Lee, our teacher, smiled.', ['Mrs. Lee smiled.', 'Mrs. Lee and our teacher smiled.'])
])();
const perfectTense: G = () => one([() => mc('Which verb is in the present perfect tense?', 'has finished', ['finished', 'will finish']), () => mc('Which verb is in the past perfect tense?', 'had eaten', ['ate', 'has eaten']), () => mc('Which verb is in the future perfect tense?', 'will have gone', ['went', 'has gone'])])();
const semicolon: G = () => one([
  () => mc('Which sentence uses a semicolon correctly?', 'I love to read; my brother loves to draw.', ['I love; to read my brother loves to draw.', 'I love to read my brother; loves to draw.']),
  () => mc('Which is correct?', 'It rained all day; we stayed inside.', ['It rained; all day we stayed inside.', 'It; rained all day we stayed inside.'])
])();
const colon: G = () => one([
  () => mc('Which sentence uses a colon correctly?', 'Bring three things: a pencil, paper, and a Bible.', ['Bring: three things a pencil, paper, and a Bible.', 'Bring three things a pencil: paper, and a Bible.']),
  () => mc('Which time is written correctly?', '3:30', ['3;30', '3.30']),
  () => mc('Which Bible reference is written correctly?', 'John 3:16', ['John 3;16', 'John: 3 16'])
])();
const predNom: G = () => one([
  () => mc('In "Daniel was a prophet," what is "prophet"?', 'a predicate noun', ['a direct object', 'an adverb']),
  () => mc('In "The soup tastes salty," what is "salty"?', 'a predicate adjective', ['a direct object', 'a verb']),
  () => mc('In "My father is a pastor," what is "pastor"?', 'a predicate noun', ['an adjective', 'a preposition'])
])();
const indirectObj: G = () => one([
  () => mc('What is the indirect object? "Mom gave Sam a hug."', 'Sam', ['a hug', 'Mom']),
  () => mc('What is the indirect object? "Grandpa told us a story."', 'us', ['a story', 'Grandpa']),
  () => mc('What is the indirect object? "Jesus gave the disciples bread."', 'the disciples', ['bread', 'Jesus'])
])();
const analogy: G = () => { const [q, a, w] = one([['Bird is to nest as bee is to ___.', 'hive', ['flower', 'honey']], ['Hot is to cold as up is to ___.', 'down', ['over', 'high']], ['Author is to book as painter is to ___.', 'painting', ['brush', 'color']], ['Shepherd is to sheep as farmer is to ___.', 'crops', ['tractor', 'barn']]] as [string, string, string[]][]); return mc(q, a, w); };
const connotation: G = () => one([
  () => mc('Which word has the most positive feeling?', 'thrifty', ['cheap', 'stingy']),
  () => mc('Which word has the most positive feeling?', 'confident', ['bossy', 'proud']),
  () => mc('Which word sounds the most negative?', 'nosy', ['curious', 'interested']),
  () => mc('Which word sounds the most positive?', 'slender', ['skinny', 'bony'])
])();
const correlative: G = () => one([
  () => mc('Which pair are correlative conjunctions?', 'either ... or', ['and ... but', 'because ... so']),
  () => mc('Which pair are correlative conjunctions?', 'both ... and', ['so ... then', 'or ... but']),
  () => mc('Which pair are correlative conjunctions?', 'neither ... nor', ['if ... and', 'but ... so'])
])();
const titles: G = () => one([
  () => mc('How should a book title be written?', "Charlotte's Web (underlined or in italics)", ['"charlotte\'s web"', "charlotte's web"]),
  () => mc('How should a poem title be written?', 'in quotation marks', ['in italics only', 'all lowercase']),
  () => mc('Which title is capitalized correctly?', 'The Lion and the Mouse', ['The lion and the mouse', 'the Lion And The Mouse'])
])();
const letterParts: G = () => one([() => mc('What part of a letter says "Dear Grandma,"?', 'greeting', ['closing', 'body']), () => mc('What part of a letter says "Love, Emma"?', 'closing and signature', ['greeting', 'heading'])])();
const storyOrder: G = () => ({ k: 'tiles', say: 'Put the story in order.', answer: ['First, we mixed the batter.', 'Next, we baked the cake.', 'Last, we ate it!'], tiles: shuffle(['First, we mixed the batter.', 'Next, we baked the cake.', 'Last, we ate it!']), joiner: ' ' });
const topicSentence: G = () => one([
  () => mc('Which is the best topic sentence for a paragraph about dogs?', 'Dogs make wonderful pets.', ['My dog is brown.', 'I also like cats.']),
  () => mc('Best topic sentence for a paragraph about fall?', 'Fall is a colorful season.', ['Leaves are red.', 'I have a coat.']),
  () => mc('Best topic sentence about a church picnic?', 'Our church picnic was full of fun.', ['We ate chips.', 'It was Saturday.'])
])();
const rhyme: G = () => { const [a, b, c] = one([['cat', 'hat', 'dog'], ['sun', 'run', 'cup'], ['bee', 'tree', 'bug'], ['star', 'car', 'moon'], ['king', 'ring', 'cake']]); return mc(`Which word rhymes with ${a}?`, b, [c, one(NOUNS)]); };
const position: G = () => { const [p, e] = one([['on', '📦🐱'], ['under', '🐱'], ['in', '📦']]); return mc(`Finish the sentence: "The cat is ___ the box."`, p, ['on', 'under', 'in', 'behind'].filter(x => x !== p).slice(0, 2), { visual: { v: 'emoji', items: e.length > 2 ? ['🐱', '📦'] : [e], size: 80 } }); };
const feelings: G = () => { const [f, e] = one([['happy', '😀'], ['sad', '😢'], ['angry', '😠'], ['scared', '😨'], ['surprised', '😮']]); return mc('How does this face feel?', f, ['happy', 'sad', 'angry', 'scared', 'surprised'].filter(x => x !== f).slice(0, 2), { visual: { v: 'emoji', items: [e], size: 140 } }); };
const category: G = () => { const [cat, list] = one([['animals', ANIMALS], ['places', PLACES], ['things', THINGS]] as [string, string[]][]); const others = NOUNS.filter(n => !list.includes(n)); return { k: 'hunt', say: `Tap every word that names ${cat}.`, label: cat, cards: shuffle([...pick(list, 3).map(w => ({ e: w, name: w, yes: true })), ...pick(others, 3).map(w => ({ e: w, name: w, yes: false }))]) }; };
const partsReview: G = () => { const [w, p] = one([[one(NOUNS), 'noun'], [one(VERBS)[0], 'verb'], [one(ADJ), 'adjective'], [one(ADV), 'adverb'], [one(PREP), 'preposition']]); return mc(`What part of speech is "${w}"?`, p, ['noun', 'verb', 'adjective', 'adverb', 'preposition'].filter(x => x !== p).slice(0, 3)); };

const W = (title: string, ...gens: G[]): Week => ({ title, tags: ['language'], make: (d: Day) => shuffle(Array.from({ length: 4 + d * 2 }, (_, i) => gens[i % gens.length](d))) });

const K: Week[] = [
  W('Sentences start with a capital', capFirst), W('Sentences end with a mark', endMark), W('Naming words: people', nounKind, findNoun), W('Naming words: places and things', nounKind, category),
  W('Action words', findVerb), W('Describing words', findAdj, adjInSentence), W('Opposites', opposite), W('Rhyming words', rhyme), W('Review', capFirst, findNoun, findVerb, opposite),
  W('ABC order', firstInAbc), W('One and more than one', plural), W('Asking sentences', endMark, kindOfSentence), W('The word I is a capital', capI),
  W('Names start with capitals', properCap), W('Days of the week', properCap), W('Where is it?', position), W('Feelings words', feelings), W('Review', rhyme, plural, properCap, endMark),
  W('Words that mean the same', synonym), W('First, next, last', storyOrder), W('Complete sentences', complete), W('Two words make one', compound), W('Clap the syllables', compound, rhyme),
  W('Telling and asking', kindOfSentence), W('Exciting sentences', endMark), W('Things that already happened', pastTense), W('He, she, they', pronoun), W('Review', synonym, complete, pastTense, pronoun),
  W('Describing with our senses', findAdj), W('Writing a letter', letterParts), W('Story beginnings and endings', storyOrder), W('Sorting words', category), W('A or an', aOrAn),
  W('Punctuation review', endMark, capFirst), W('Word review', findNoun, findVerb, findAdj), W('Kindergarten review', capFirst, endMark, findNoun, findVerb, opposite, rhyme),
];
const G1: Week[] = [
  W('Complete sentences', complete, capFirst), W('Statements and questions', kindOfSentence, endMark), W('Commands and exclamations', kindOfSentence), W('Nouns', findNoun, nounKind),
  W('Proper nouns', properCap), W('Plural nouns', plural), W('Verbs', findVerb, findVerbInSentence), W('Past tense verbs', pastTense), W('Review', complete, findNoun, plural, pastTense),
  W('Verbs that agree', verbAgree), W('Adjectives', findAdj, adjInSentence), W('Comparing words', compareAdj), W('Pronouns', pronoun), W('Naming part of a sentence', subjectPart),
  W('Telling part of a sentence', predicatePart), W('Contractions', contraction), W('Synonyms', synonym), W('Review', verbAgree, compareAdj, pronoun, contraction),
  W('Antonyms', opposite), W('ABC order', abcOrder, firstInAbc), W('A and an', aOrAn), W('Compound words', compound), W('Possessive nouns', possessive), W('Capital letters', properCap, capI),
  W('Days and months', properCap, abbrev), W('Homophones', homophone), W('Review', opposite, possessive, homophone, abcOrder), W('Friendly letters', letterParts), W('Order words', storyOrder),
  W('Topic sentences', topicSentence), W('Joining sentences', combine), W('Fragments', fragment), W('Parts of speech', partsReview), W('Punctuation', endMark, commaDate), W('Word review', synonym, opposite, compound),
  W('1st grade review', complete, plural, pastTense, pronoun, contraction, homophone),
];
const G2: Week[] = [
  W('Sentences', complete, kindOfSentence), W('Subject and predicate', subjectPart, predicatePart), W('Nouns', findNoun, nounKind), W('Proper nouns', properCap),
  W('Plural nouns', plural), W('Irregular plurals', plural), W('Possessive nouns', possessive), W('Pronouns', pronoun), W('Review', subjectPart, plural, possessive, pronoun),
  W('Action verbs', findVerbInSentence), W('Verb tenses', pastTense, tenseFuture), W('Irregular verbs', pastTense), W('Helping verbs', helpingVerb), W('Linking verbs', linking),
  W('Subject-verb agreement', verbAgree), W('Adjectives', adjInSentence), W('Comparing with -er and -est', compareAdj), W('Review', pastTense, helpingVerb, verbAgree, compareAdj),
  W('Adverbs', adverb, adverbIn), W('Commas in a series', commaSeries), W('Commas in dates and places', commaDate, commaAddress), W('Abbreviations', abbrev), W('Contractions', contraction),
  W('Homophones', homophone), W('Prefixes', prefixMeaning), W('Suffixes', suffixMeaning), W('Review', adverb, commaSeries, homophone, prefixMeaning),
  W('Synonyms and antonyms', synonym, opposite), W('ABC order and guide words', abcOrder, guideWords), W('Combining sentences', combine), W('Fragments and run-ons', fragment),
  W('Quotation marks', quotes), W('Paragraphs', topicSentence), W('Friendly letters', letterParts), W('Parts of speech', partsReview), W('2nd grade review', subjectPart, plural, pastTense, adverb, commaSeries, quotes),
];
const G3: Week[] = [
  W('Four kinds of sentences', kindOfSentence), W('Complete subject and predicate', subjectPart, predicatePart), W('Fragments and run-ons', fragment), W('Compound sentences', conj),
  W('Common and proper nouns', properCap, nounKind), W('Singular and plural nouns', plural), W('Possessive nouns', possessive), W('Pronouns', pronoun), W('Review', conj, plural, possessive, pronoun),
  W('Action and linking verbs', findVerbInSentence, linking), W('Helping verbs', helpingVerb), W('Past, present, and future', pastTense, tenseFuture), W('Irregular verbs', pastTense),
  W('Subject-verb agreement', verbAgree), W('Adjectives and articles', adjInSentence, aOrAn), W('Comparative and superlative', compareAdj), W('Adverbs', adverbIn, adverb),
  W('Review', linking, tenseFuture, verbAgree, compareAdj), W('Prepositions', prepIn), W('Interjections', interj), W('Conjunctions', conj), W('Commas', commaSeries, commaDate, commaAddress),
  W('Quotation marks', quotes), W('Titles', titles), W('Review', prepIn, conj, quotes, titles), W('Homophones', homophone), W('Prefixes and suffixes', prefixMeaning, suffixMeaning),
  W('Multiple-meaning words', multiMeaning), W('Similes and metaphors', simile), W('Idioms', idiom), W('Dictionary skills', guideWords, abcOrder), W('Paragraphs', topicSentence),
  W('Letters', letterParts), W('Parts of speech', partsReview), W('Combining sentences', combine, conj), W('3rd grade review', kindOfSentence, possessive, pastTense, prepIn, quotes, simile),
];
const G4: Week[] = [
  W('Sentence types', kindOfSentence), W('Subjects and predicates', subjectPart, predicatePart), W('Compound subjects', compSubj), W('Compound predicates', compPred),
  W('Compound sentences', conj), W('Fragments and run-ons', fragment), W('Nouns', properCap, plural), W('Possessive nouns', possessive), W('Review', compSubj, compPred, conj, fragment),
  W('Pronouns', pronoun), W('Action verbs and direct objects', directObj), W('Linking and helping verbs', linking, helpingVerb), W('Verb tenses', pastTense, tenseFuture), W('Irregular verbs', pastTense),
  W('Subject-verb agreement', verbAgree), W('Adjectives', adjInSentence, compareAdj), W('Adverbs', adverbIn), W('Review', directObj, linking, verbAgree, adverbIn),
  W('Prepositions', prepIn), W('Prepositional phrases', prepPhrase), W('Conjunctions', conj), W('Interjections', interj), W('Commas', commaSeries, commaDate), W('Quotation marks', quotes),
  W('Titles', titles), W('Review', prepPhrase, conj, quotes, titles), W('Homophones', homophone), W('Prefixes and suffixes', prefixMeaning, suffixMeaning), W('Figurative language', simile, idiom),
  W('Multiple-meaning words', multiMeaning), W('Analogies', analogy), W('Paragraphs', topicSentence), W('Letters', letterParts), W('Parts of speech', partsReview), W('Sentence combining', combine),
  W('4th grade review', compSubj, directObj, pastTense, prepPhrase, simile, analogy),
];
const G5: Week[] = [
  W('Sentences and clauses', kindOfSentence, clause), W('Simple, compound, complex', clause, conj), W('Fragments and run-ons', fragment), W('Compound subjects and predicates', compSubj, compPred),
  W('Nouns and appositives', appositive), W('Possessives', possessive), W('Pronouns', pronoun), W('Direct and indirect objects', directObj, indirectObj), W('Review', clause, appositive, indirectObj, fragment),
  W('Predicate nouns and adjectives', predNom, linking), W('Verb tenses', pastTense, tenseFuture), W('Perfect tenses', perfectTense), W('Irregular verbs', pastTense), W('Subject-verb agreement', verbAgree),
  W('Adjectives and adverbs', adjInSentence, adverbIn), W('Comparisons', compareAdj), W('Prepositional phrases', prepPhrase), W('Review', predNom, perfectTense, verbAgree, prepPhrase),
  W('Coordinating conjunctions', conj), W('Correlative conjunctions', correlative), W('Subordinating conjunctions', clause), W('Interjections', interj), W('Commas', commaSeries, commaDate, commaAddress),
  W('Semicolons and colons', semicolon, colon), W('Quotations and titles', quotes, titles), W('Review', correlative, semicolon, colon, quotes), W('Homophones and confusing words', homophone),
  W('Prefixes, suffixes, roots', prefixMeaning, suffixMeaning), W('Figurative language', simile, idiom), W('Connotation', connotation), W('Analogies', analogy), W('Multiple meanings', multiMeaning),
  W('Paragraphs and letters', topicSentence, letterParts), W('Parts of speech', partsReview), W('Sentence combining', combine, clause), W('5th grade review', clause, appositive, perfectTense, semicolon, connotation, analogy),
];
export const LANGUAGE_WEEKS: Record<Grade, Week[]> = { 0: K, 1: G1, 2: G2, 3: G3, 4: G4, 5: G5 };
export const languageCourse = (g: Grade): Course => yearCourse('language', g, 'Language', `la${g}`, LANGUAGE_WEEKS[g]);
