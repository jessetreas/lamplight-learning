// Bible: her Abeka ABC memory verses (King James Version), Bible story order, and Bible questions.
// A, C and E are confirmed from her cards; the rest follow the matching published ABC list
// (same A, B, C, D, E). P is confirmed from her card too. Change a line here if her card says something different.
import { LINES } from './more';

const line = (key: string, text: string) => { LINES[key] = text; return key; };
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);

export type Verse = { letter: string; text: string; ref: string; parts: string[]; blank: string; voice: string; partKeys: string[]; gapVoice: string; textVoice: string; refVoice: string };
const V = (letter: string, ref: string, parts: string[], blank: string): Verse => {
  const text = parts.join(' ');
  const spoken = ref.replace(':', ' ').replace(/^1 /, 'First ').replace(/^2 /, 'Second ');
  const voice = line('bv_' + letter.toLowerCase(), `${text} ${spoken}.`);
  const partKeys = parts.map((p, i) => line(`bp_${letter.toLowerCase()}${i}`, p.replace(/[,;:.]$/, '') + '.'));
  line('bw_' + slug(blank), blank + '.');
  // the verse read with the missing word left out ("All have, blank, and come short...")
  const gapVoice = line('bf_' + letter.toLowerCase(), text.replace(new RegExp(`\\b${blank}\\b`), 'blank'));
  const textVoice = line('bt_' + letter.toLowerCase(), text);            // the verse alone, no reference
  const refVoice = line('br_' + letter.toLowerCase(), spoken + '.');       // just "Romans 3 23."
  return { letter, text, ref, parts, blank, voice, partKeys, gapVoice, textVoice, refVoice };
};
export const ABC: Verse[] = [
  V('A', 'Romans 3:23', ['All have sinned,', 'and come short', 'of the glory of God.'], 'sinned'),
  V('B', 'Acts 16:31', ['Believe on the Lord Jesus Christ,', 'and thou shalt', 'be saved.'], 'Believe'),
  V('C', 'Ephesians 6:1', ['Children, obey your parents', 'in the Lord:', 'for this is right.'], 'obey'),
  V('D', 'Psalm 34:14', ['Depart from evil,', 'and do good.'], 'good'),
  V('E', 'Proverbs 20:11', ['Even a child', 'is known', 'by his doings.'], 'child'),  // from her Abeka card
  V('F', 'Isaiah 43:5', ['Fear not:', 'for I am', 'with thee.'], 'Fear'),
  V('G', '1 John 4:8', ['God', 'is', 'love.'], 'love'),
  V('H', 'Exodus 20:12', ['Honour thy father', 'and', 'thy mother.'], 'mother'),
  V('I', 'John 15:5', ['I am the vine,', 'ye are', 'the branches.'], 'vine'),
  V('J', 'John 11:35', ['Jesus', 'wept.'], 'wept'),
  V('K', 'Psalm 34:13', ['Keep thy tongue', 'from evil.'], 'tongue'),
  V('L', 'Isaiah 45:22', ['Look unto me,', 'and be ye', 'saved.'], 'Look'),
  V('M', 'John 3:7', ['Marvel not that I said unto thee,', 'Ye must be', 'born again.'], 'Marvel'),
  V('N', 'Matthew 6:24', ['No man', 'can serve', 'two masters.'], 'masters'),
  V('O', 'Psalm 118:1', ['O give thanks unto the Lord;', 'for he', 'is good.'], 'thanks'),
  V('P', 'Psalm 147:1', ['Praise ye the Lord:', 'for it is good', 'to sing praises unto our God.'], 'sing'),  // from her Abeka card
  V('Q', '1 Thessalonians 5:19', ['Quench not', 'the Spirit.'], 'Spirit'),
  V('R', 'Exodus 20:8', ['Remember the sabbath day,', 'to keep it', 'holy.'], 'holy'),
  V('S', 'Matthew 6:33', ['Seek ye first', 'the kingdom', 'of God.'], 'Seek'),
  V('T', 'Proverbs 3:5', ['Trust in the Lord', 'with all', 'thine heart.'], 'heart'),
  V('U', 'Isaiah 9:6', ['Unto us', 'a child', 'is born.'], 'born'),
  V('V', 'Romans 12:19', ['Vengeance is mine;', 'I will repay,', 'saith the Lord.'], 'repay'),
  V('W', 'Psalm 27:14', ['Wait', 'on the Lord.'], 'Wait'),
  V('X', '2 Peter 1:4', ['Exceeding great', 'and precious', 'promises.'], 'promises'),
  V('Y', 'Matthew 5:14', ['Ye are the light', 'of the', 'world.'], 'world'),
  V('Z', 'Psalm 97:8', ['Zion heard,', 'and was', 'glad.'], 'glad'),
];
export const blankKey = (w: string) => 'bw_' + slug(w);


/* ---------- Bible questions ---------- */
export type Question = { voice: string; q: string; a: string; wrong: string[]; aKey: string; wKeys: string[] };
const Q = (q: string, a: string, wrong: string[]): Question => ({
  q, a, wrong, voice: line('bq_' + slug(q), q), aKey: line('ba_' + slug(a), a), wKeys: wrong.map(w => line('ba_' + slug(w), w)),
});

/* ---------- Bible stories ----------
   Jessica tells the story first, one picture at a time (tell). Then she drags the pictures to their numbers
   (tap a picture to hear its sentence, cap). Then she answers questions and fills in a missing word,
   with the story's pictures still on screen. */
export type Step = { e: string; cap: string; voice: string; tell: string; tellVoice: string };
export type Story = { name: string; intro: string; steps: Step[]; qs: Question[]; blank: { step: number; word: string; gapVoice: string } };
const S = (name: string, steps: [string, string, string][], qs: Question[], blank: [number, string]): Story => {
  const st = steps.map(([e, cap, tell]) => ({ e, cap, voice: line('bc_' + slug(cap), cap), tell, tellVoice: line('bt2_' + slug(tell), tell) }));
  const cap = st[blank[0]].cap;
  line('bw_' + slug(blank[1]), blank[1] + '.');
  return {
    name, intro: line('bsi_' + slug(name), `Listen to the story of ${name}.`), steps: st, qs,
    blank: { step: blank[0], word: blank[1], gapVoice: line('bg_' + slug(cap), cap.replace(new RegExp(`\\b${blank[1]}\\b`), 'blank')) },
  };
};
line('bi_drag', 'Now drag each picture to its number. Tap a picture to hear it again.');
line('bi_sfill', 'Which word is missing?');
line('bi_notthere', 'Not that spot. Listen.');

export const STORIES: Story[] = [
  S('Creation', [
    ['🌍', 'God made the world.', 'In the beginning, God made the heaven and the earth. He made the light, the sky, and the sea.'],
    ['🌳', 'God made plants and animals.', 'God made trees and flowers grow. He made fish, birds, and every animal.'],
    ['🧑', 'God made Adam and Eve.', 'Then God made the first man, Adam, and the first woman, Eve. God saw that it was very good.'],
  ], [Q('Who made the world?', 'God.', ['Adam.', 'A lion.']), Q('Who was the first man?', 'Adam.', ['Noah.', 'David.'])], [0, 'world']),
  S('Adam and Eve', [
    ['🏞️', 'God put Adam and Eve in a garden.', 'God put Adam and Eve in a beautiful garden. He told them not to eat from one tree.'],
    ['🐍', 'A snake tricked Eve.', 'A sneaky snake told Eve to eat the fruit. Eve ate it, and Adam ate it too.'],
    ['🚪', 'They had to leave the garden.', 'They did not obey God. That was sin, so they had to leave the garden.'],
  ], [Q('What did God tell them not to do?', 'Eat from one tree.', ['Play in the garden.', 'Name the animals.']), Q('Who tricked Eve?', 'A snake.', ['A lion.', 'A bird.'])], [1, 'snake']),
  S('Noah', [
    ['🔨', 'Noah built a big ark.', 'People everywhere were doing wrong, but Noah loved God. God told Noah to build a big boat called an ark.'],
    ['🦒', 'The animals came two by two.', 'Noah and his family went into the ark. The animals came in, two by two.'],
    ['🌧️', 'It rained and rained.', 'Then it rained for forty days and forty nights. Water covered the earth, but God kept the ark safe.'],
    ['🌈', 'God put a rainbow in the sky.', 'When the water went down, God put a rainbow in the sky. It was His promise.'],
  ], [Q('Who built the ark?', 'Noah.', ['Jonah.', 'Peter.']), Q('What did God put in the sky?', 'A rainbow.', ['A kite.', 'A plane.'])], [3, 'rainbow']),
  S('Abraham', [
    ['🏕️', 'God told Abraham to move.', 'God told Abraham to leave his home and go to a new land. Abraham obeyed God.'],
    ['⭐', 'God showed him the stars.', 'God told Abraham to look up and count the stars. God said his family would be that big!'],
    ['👶', 'God gave Abraham a son, Isaac.', 'Abraham and Sarah were very old, but God gave them a baby boy named Isaac.'],
  ], [Q('What did God tell Abraham to count?', 'The stars.', ['The sheep.', 'The trees.']), Q('What was the name of Abraham\u2019s son?', 'Isaac.', ['Noah.', 'Samuel.'])], [1, 'stars']),
  S('Joseph', [
    ['🧥', 'Joseph got a coat of many colors.', 'Jacob gave his son Joseph a coat of many colors. His brothers were jealous.'],
    ['😢', 'His brothers sold him.', 'The brothers sold Joseph, and he was taken far away to Egypt.'],
    ['👑', 'God made Joseph a ruler.', 'God was with Joseph. The king made Joseph a ruler over all of Egypt.'],
    ['🤗', 'Joseph forgave his brothers.', 'When his brothers came for food, Joseph forgave them and took care of them.'],
  ], [Q('What did Joseph\u2019s father give him?', 'A coat of many colors.', ['A bike.', 'A crown.']), Q('What did Joseph do when his brothers came?', 'He forgave them.', ['He hid from them.', 'He laughed at them.'])], [3, 'forgave']),
  S('Moses', [
    ['🧺', 'Baby Moses floated in a basket.', 'Baby Moses\u2019 mother hid him in a basket by the river. A princess found him and kept him.'],
    ['🔥', 'God spoke from a burning bush.', 'When Moses grew up, God spoke to him from a bush on fire. God said, Lead my people out of Egypt.'],
    ['🌊', 'God parted the Red Sea.', 'God made a dry path through the Red Sea, and His people walked across.'],
    ['📜', 'God gave Moses His rules.', 'On a mountain, God gave Moses the Ten Commandments.'],
  ], [Q('Who found baby Moses?', 'A princess.', ['A bear.', 'A fisherman.']), Q('How many rules did God give Moses?', 'Ten.', ['Two.', 'Fifty.'])], [0, 'basket']),
  S('Joshua and Jericho', [
    ['🏰', 'Jericho had big walls.', 'The city of Jericho had big, strong walls. God told Joshua how to win.'],
    ['🚶', 'The people marched around the city.', 'For seven days, God\u2019s people marched around the city.'],
    ['📯', 'The priests blew their trumpets.', 'On the seventh day, the priests blew their trumpets and the people shouted.'],
    ['💥', 'The walls fell down!', 'And the walls fell down flat! God kept His promise.'],
  ], [Q('Who led God\u2019s people at Jericho?', 'Joshua.', ['Jonah.', 'Peter.']), Q('What fell down at Jericho?', 'The walls.', ['The trees.', 'The stars.'])], [2, 'trumpets']),
  S('Samuel', [
    ['🛏️', 'Little Samuel was in bed.', 'Little Samuel lived at God\u2019s house with Eli the priest. One night he was in bed.'],
    ['👂', 'God called Samuel.', 'He heard a voice say, Samuel! He thought it was Eli, but it was God calling.'],
    ['🙏', 'Samuel said, Speak, Lord.', 'Samuel said, Speak, Lord, for I am listening. Samuel grew up to serve God.'],
  ], [Q('Who was calling Samuel?', 'God.', ['Eli.', 'His mother.']), Q('What did Samuel say?', 'Speak, Lord, I am listening.', ['Go away.', 'I am sleepy.'])], [0, 'bed']),
  S('David and Goliath', [
    ['🐑', 'David took care of sheep.', 'David was a shepherd boy. He took care of his father\u2019s sheep.'],
    ['🛡️', 'Goliath was a giant.', 'A giant named Goliath made fun of God\u2019s people. Everyone was afraid.'],
    ['🪨', 'David picked five stones.', 'David trusted God. He picked five smooth stones and took his sling.'],
    ['🏆', 'God helped David win.', 'David threw one stone, and the giant fell down. God helped David win!'],
  ], [Q('Who did David fight?', 'Goliath.', ['Samuel.', 'Daniel.']), Q('How many stones did David pick?', 'Five.', ['One.', 'Ten.'])], [2, 'stones']),
  S('Daniel', [
    ['🙏', 'Daniel prayed to God.', 'Daniel prayed to God three times every day.'],
    ['📜', 'The king made a bad rule.', 'Bad men tricked the king into making a rule: no praying to God.'],
    ['🦁', 'Daniel was put with the lions.', 'Daniel kept praying, so they put him in a den of hungry lions.'],
    ['😇', 'God shut the lions\u2019 mouths.', 'God sent an angel to shut the lions\u2019 mouths. Daniel was safe!'],
  ], [Q('Who was put with the lions?', 'Daniel.', ['Esther.', 'Abraham.']), Q('Who kept Daniel safe?', 'God.', ['The king.', 'The lions.'])], [0, 'prayed']),
  S('Jonah', [
    ['🏙️', 'God told Jonah to go to Nineveh.', 'God told Jonah to go and preach to the city of Nineveh.'],
    ['⛵', 'Jonah ran away on a ship.', 'But Jonah ran away on a ship. A big storm came.'],
    ['🐋', 'A big fish swallowed Jonah.', 'Jonah was thrown into the sea, and a big fish swallowed him. Jonah prayed inside the fish.'],
    ['🙌', 'Jonah obeyed God.', 'The fish spit Jonah out on land. This time, Jonah obeyed God and went to Nineveh.'],
  ], [Q('Who was swallowed by a big fish?', 'Jonah.', ['Daniel.', 'Joseph.']), Q('Where did God tell Jonah to go?', 'Nineveh.', ['Egypt.', 'The garden.'])], [1, 'ship']),
  S('Esther', [
    ['👑', 'Esther became the queen.', 'A girl named Esther became the queen.'],
    ['😟', 'A bad man had a plan.', 'A bad man named Haman made a plan to hurt Esther\u2019s people.'],
    ['🤴', 'Esther asked the king for help.', 'Esther prayed, and then she was brave. She went to the king and asked him for help.'],
    ['🎉', 'God saved her people.', 'The king listened, and God saved Esther\u2019s people.'],
  ], [Q('Who became the queen?', 'Esther.', ['Mary.', 'Eve.']), Q('Who did Esther ask for help?', 'The king.', ['A shepherd.', 'A fisherman.'])], [2, 'king']),
  S('Christmas', [
    ['👼', 'An angel told Mary good news.', 'An angel came to Mary and said, You will have a baby, and His name will be Jesus.'],
    ['👶', 'Jesus was born in Bethlehem.', 'Jesus was born in Bethlehem and laid in a manger.'],
    ['🐑', 'Shepherds came to see Him.', 'Angels told shepherds the good news, and they came to see baby Jesus.'],
    ['⭐', 'Wise men followed the star.', 'Wise men followed a star and brought gifts to Jesus.'],
  ], [Q('Where was Jesus born?', 'In Bethlehem.', ['In a castle.', 'On a boat.']), Q('Who was the mother of Jesus?', 'Mary.', ['Eve.', 'Esther.'])], [3, 'star']),
  S('The boy Jesus', [
    ['🚶', 'Jesus went to Jerusalem.', 'When Jesus was twelve, He went to Jerusalem with Mary and Joseph.'],
    ['🔍', 'Mary and Joseph looked for Him.', 'On the way home, they could not find Jesus. They looked and looked.'],
    ['🏛️', 'Jesus was at the temple.', 'They found Him at the temple, talking with the teachers about God.'],
  ], [Q('How old was Jesus?', 'Twelve.', ['Two.', 'Fifty.']), Q('Where did they find Jesus?', 'At the temple.', ['At the sea.', 'In a tree.'])], [2, 'temple']),
  S('Jesus calms the storm', [
    ['⛵', 'Jesus and His friends got in a boat.', 'Jesus and His disciples got into a boat. Jesus fell asleep.'],
    ['🌊', 'A big storm came.', 'A big storm came, and the waves filled the boat. His friends were afraid.'],
    ['🌤️', 'Jesus calmed the storm.', 'Jesus stood up and said, Peace, be still. The wind stopped, and it was calm.'],
  ], [Q('What was Jesus doing in the boat?', 'Sleeping.', ['Fishing.', 'Singing.']), Q('What did Jesus say to the storm?', 'Peace, be still.', ['Go away.', 'Hurry up.'])], [1, 'storm']),
  S('Jesus feeds the five thousand', [
    ['👥', 'Lots of people came to hear Jesus.', 'Five thousand people came to hear Jesus teach. They got hungry.'],
    ['👦', 'A boy had five loaves and two fish.', 'A boy had five loaves of bread and two fish. He gave them to Jesus.'],
    ['🙏', 'Jesus thanked God for the food.', 'Jesus thanked God and broke the bread.'],
    ['🧺', 'Everyone ate, and there was food left over.', 'Everyone ate all they wanted, and there were twelve baskets left over!'],
  ], [Q('How many fish did the boy have?', 'Two.', ['Ten.', 'One hundred.']), Q('How many people did Jesus feed?', 'Five thousand.', ['Five.', 'Twelve.'])], [1, 'fish']),
  S('Zacchaeus', [
    ['🪙', 'Zacchaeus took too much money.', 'Zacchaeus was a tax man. He took too much money from people.'],
    ['🌳', 'Zacchaeus climbed a tree.', 'He was short, so he climbed a tree to see Jesus.'],
    ['👋', 'Jesus said, come down.', 'Jesus said, Zacchaeus, come down. I am coming to your house today.'],
    ['🏠', 'Zacchaeus gave the money back.', 'Zacchaeus was sorry. He gave back the money and more!'],
  ], [Q('Why did Zacchaeus climb a tree?', 'To see Jesus.', ['To get apples.', 'To hide.']), Q('What did Zacchaeus give back?', 'The money.', ['A sheep.', 'A boat.'])], [1, 'tree']),
  S('Blind Bartimaeus', [
    ['🧎', 'A blind man sat by the road.', 'A blind man named Bartimaeus sat by the road. He could not see.'],
    ['📣', 'He called out to Jesus.', 'When Jesus walked by, he called out, Jesus, help me!'],
    ['👀', 'Jesus made him see!', 'Jesus made his eyes well, and he could see! He followed Jesus.'],
  ], [Q('What could Bartimaeus not do?', 'See.', ['Sing.', 'Swim.']), Q('Who helped Bartimaeus?', 'Jesus.', ['A doctor.', 'A king.'])], [0, 'road']),
  S('The lost sheep', [
    ['🐑', 'A shepherd had one hundred sheep.', 'Jesus told a story. A shepherd had one hundred sheep.'],
    ['🔍', 'One sheep was lost.', 'One little sheep got lost, so the shepherd looked and looked.'],
    ['🎉', 'He found it and was so happy!', 'He found it, carried it home, and was so happy! God loves us like that.'],
  ], [Q('How many sheep did the shepherd have?', 'One hundred.', ['Three.', 'Twelve.']), Q('What did the shepherd do?', 'He looked for the lost sheep.', ['He went to sleep.', 'He sold the sheep.'])], [1, 'lost']),
  S('The good Samaritan', [
    ['🤕', 'A man was hurt by the road.', 'Jesus told a story. Robbers hurt a man and left him by the road.'],
    ['🚶', 'Two men walked past him.', 'A priest walked right past him. Then another man walked past too.'],
    ['🩹', 'A Samaritan helped him.', 'Then a Samaritan stopped. He took care of the man and helped him get well.'],
  ], [Q('Who stopped to help?', 'The Samaritan.', ['The priest.', 'Nobody.']), Q('What does this story teach?', 'Be kind to others.', ['Walk fast.', 'Stay home.'])], [2, 'helped']),
  S('Easter', [
    ['✝️', 'Jesus died on the cross.', 'Jesus died on the cross for our sins.'],
    ['🪨', 'Jesus was put in a tomb.', 'His friends put Him in a tomb and rolled a big stone in front.'],
    ['🌅', 'Jesus rose again!', 'On the third day, the stone was rolled away. Jesus was alive! He rose again!'],
  ], [Q('Why did Jesus die on the cross?', 'For our sins.', ['Because He was tired.', 'To build a house.']), Q('Did Jesus stay dead?', 'No, He rose again!', ['Yes.', 'Nobody knows.'])], [1, 'tomb']),
  S('Jesus goes back to heaven', [
    ['🌅', 'Jesus was alive again.', 'After Jesus rose again, many people saw Him alive.'],
    ['👣', 'He talked with His friends.', 'He talked with His friends and told them to tell everyone about Him.'],
    ['☁️', 'He went up into heaven.', 'Then He went up into heaven in a cloud.'],
    ['😇', 'Angels said He will come back!', 'Angels said, Jesus will come back again one day!'],
  ], [Q('Where is Jesus now?', 'In heaven.', ['In the sea.', 'In a cave.']), Q('Will Jesus come back?', 'Yes, one day!', ['No, never.', 'Only to Egypt.'])], [2, 'heaven']),
];

/* ---------- questions about God and the Bible (not tied to one story) ---------- */
export const QUESTIONS: Question[] = [
  Q('Who made you?', 'God made me.', ['I made me.', 'A bird made me.']),
  Q('What else did God make?', 'God made all things.', ['God made only the sun.', 'God made nothing.']),
  Q('What is the Bible?', 'God\u2019s Word.', ['A song book.', 'A story about a dog.']),
  Q('Who is God\u2019s Son?', 'Jesus.', ['Noah.', 'Moses.']),
  Q('Can we talk to God?', 'Yes, when we pray.', ['No, never.', 'Only on Sunday.']),
  Q('Who should children obey?', 'Their parents.', ['Nobody.', 'Their toys.']),
  Q('How many gods are there?', 'Only one true God.', ['Two.', 'Ten.']),
  Q('How many disciples did Jesus have?', 'Twelve.', ['Three.', 'One hundred.']),
  Q('What is the first book of the Bible?', 'Genesis.', ['Matthew.', 'Psalms.']),
  Q('What is sin?', 'Not obeying God.', ['Being sleepy.', 'Eating lunch.']),
  Q('Can God see everything?', 'Yes, God sees all.', ['No.', 'Only in the day.']),
];

/* ---------- levels ---------- */
line('bi_fill', 'Listen to the verse. Which word is missing?');
line('bi_order', 'Listen to the verse. Tap the parts in order.');
line('bi_abc', 'Listen. Which letter is this verse?');
line('bi_intro', 'Bible time! Let us learn God\u2019s Word.');
export type BibleItem =
  | { type: 'fill'; v: Verse; choices: string[] }
  | { type: 'order'; v: Verse; order: number[] }
  | { type: 'abc'; v: Verse; choices: string[] }
  | { type: 'story'; s: Story; order: number[] }
  | { type: 'qa'; q: Question; choices: string[]; ctx?: Story }
  | { type: 'sfill'; s: Story; choices: string[] }
  | { type: 'ref'; v: Verse; choices: Verse[] }
  | { type: 'next'; v: Verse; choices: Verse[] };
const fill = (v: Verse): BibleItem => ({ type: 'fill', v, choices: shuffle([v.blank, ...pick(ABC.filter(x => x.blank !== v.blank).map(x => x.blank), 2)]) });
const order = (v: Verse): BibleItem => ({ type: 'order', v, order: shuffle(v.parts.map((_, i) => i)) });
const abc = (v: Verse): BibleItem => ({ type: 'abc', v, choices: shuffle([v.letter, ...pick(ABC.filter(x => x.letter !== v.letter).map(x => x.letter), 2)]) });
const story = (s: Story): BibleItem => ({ type: 'story', s, order: shuffle(s.steps.map((_, i) => i)) });
const qa = (q: Question, ctx?: Story): BibleItem => ({ type: 'qa', q, ctx, choices: shuffle([q.a, ...q.wrong]) });
const sfill = (s: Story): BibleItem => ({ type: 'sfill', s, choices: shuffle([s.blank.word, ...pick(STORIES.filter(x => x.blank.word !== s.blank.word).map(x => x.blank.word), 2)]) });
/** One story: hear it, put it in order, then answer about it with the pictures still showing. */
const block = (s: Story): BibleItem[] => [story(s), ...s.qs.map(q => qa(q, s)), sfill(s)];
const blocks = (...names: string[]) => names.flatMap(n => block(STORIES.find(x => x.name === n)!));
line('bi_ref', 'Listen to the verse. Where is it in the Bible?');
line('bi_next', 'Which verse comes next in the ABCs?');
const ref = (v: Verse): BibleItem => ({ type: 'ref', v, choices: shuffle([v, ...pick(ABC.filter(x => x.ref.split(' ')[0] !== v.ref.split(' ')[0]), 2)]) });
const nextOne = (v: Verse): BibleItem => {
  const i = ABC.indexOf(v), n = ABC[(i + 1) % ABC.length];
  return { type: 'next', v, choices: shuffle([n, ...pick(ABC.filter(x => x !== n && x !== v), 2)]) };
};
const letters = (ls: string) => ABC.filter(v => ls.includes(v.letter));
const verseRound = (vs: Verse[]) => shuffle([...vs.map(fill), ...pick(vs, 3).map(order)]);

const byName = (...ns: string[]) => ns.map(n => STORIES.find(x => x.name === n)!);
export type BibleLevel = { name: string; make: () => BibleItem[] };
export const BIBLE_LEVELS: BibleLevel[] = [
  { name: 'Verses A B C', make: () => [...letters('ABC').map(fill), ...letters('ABC').map(order)] },
  { name: 'Creation, Adam and Eve', make: () => blocks('Creation', 'Adam and Eve') },
  { name: 'Verses D E F G', make: () => verseRound(letters('DEFG')) },
  { name: 'Noah and Abraham', make: () => blocks('Noah', 'Abraham') },
  { name: 'Verses H I J K', make: () => verseRound(letters('HIJK')) },
  { name: 'Joseph and Moses', make: () => blocks('Joseph', 'Moses') },
  { name: 'Verses L M N O', make: () => verseRound(letters('LMNO')) },
  { name: 'Jericho and Samuel', make: () => blocks('Joshua and Jericho', 'Samuel') },
  { name: 'Verses P Q R S', make: () => verseRound(letters('PQRS')) },
  { name: 'David and Daniel', make: () => blocks('David and Goliath', 'Daniel') },
  { name: 'Verses T U V W', make: () => verseRound(letters('TUVW')) },
  { name: 'Jonah and Esther', make: () => blocks('Jonah', 'Esther') },
  { name: 'Verses X Y Z', make: () => [...letters('XYZ').map(fill), ...letters('XYZ').map(order), ...pick(ABC, 2).map(abc)] },
  { name: 'Christmas, boy Jesus', make: () => blocks('Christmas', 'The boy Jesus') },
  { name: 'Where is it? A to G', make: () => shuffle([...letters('ABCDEFG').map(ref).slice(0, 5), ...pick(letters('ABCDEFG'), 3).map(fill)]) },
  { name: 'The storm, 5,000 fed', make: () => blocks('Jesus calms the storm', 'Jesus feeds the five thousand') },
  { name: 'Where is it? H to N', make: () => shuffle([...letters('HIJKLMN').map(ref).slice(0, 5), ...pick(letters('HIJKLMN'), 3).map(fill)]) },
  { name: 'Zacchaeus, Bartimaeus', make: () => blocks('Zacchaeus', 'Blind Bartimaeus') },
  { name: 'Where is it? O to U', make: () => shuffle([...letters('OPQRSTU').map(ref).slice(0, 5), ...pick(letters('OPQRSTU'), 3).map(fill)]) },
  { name: 'Lost sheep, Samaritan', make: () => blocks('The lost sheep', 'The good Samaritan') },
  { name: 'Where is it? V to Z', make: () => shuffle([...letters('VWXYZ').map(ref), ...pick(letters('VWXYZ'), 3).map(fill)]) },
  { name: 'Easter, back to heaven', make: () => blocks('Easter', 'Jesus goes back to heaven') },
  { name: 'ABC order', make: () => pick(ABC.slice(0, 25), 8).map(nextOne) },
  { name: 'Bible questions', make: () => pick(QUESTIONS, 8).map(q => qa(q)) },
  { name: 'Bible queen', make: () => shuffle([...pick(ABC, 2).map(ref), ...pick(ABC, 2).map(fill), ...pick(ABC.slice(0, 25), 2).map(nextOne), ...pick(QUESTIONS, 2).map(q => qa(q))]).concat(block(pick(STORIES, 1)[0])) },
];
