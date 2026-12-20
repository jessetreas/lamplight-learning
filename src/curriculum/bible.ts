// Bible, kindergarten to 2nd grade. Little ones hear a story, put its pictures in order, then answer.
// Each year adds harder questions (why, what it teaches), more verses, and the books of the Bible.
// 3rd to 5th grade live in bible35.ts and use passages instead of picture ordering.
import { Course, Grade, Item, Level, Unit, mc, pick, shuffle } from '../core/types';
import { ABC, STORIES, QUESTIONS } from '../data/bible';
import { MV, NT, OT, Q, St, bookBefore, bookNext, bookTestament, bookTiles, facts, mv, qItem, storyBlock, verseFill, verseOrder, verseRef, verseSet } from './bibleKit';
import { G3_BIBLE, G4_BIBLE, G5_BIBLE } from './bible35';

const L = (id: string, title: string, make: () => Item[]): Level => ({ id, title, make });

/* ---------- kindergarten: the ABC verses and first stories ---------- */
const K_VERSES: MV[] = ABC.map(v => mv(v.ref, v.text, v.blank));
const K_STORIES: St[] = STORIES.map(s => ({
  title: s.name,
  steps: s.steps.map(x => [x.e, x.cap, x.tell] as [string, string, string]),
  qs: s.qs.map(q => [q.q, q.a, q.wrong] as Q),
}));
const kStory = (...names: string[]) => () => names.flatMap(n => {
  const s = K_STORIES.find(x => x.title === n)!, raw = STORIES.find(x => x.name === n)!;
  const cap = raw.steps[raw.blank.step].cap;
  const fill = mc(`${cap.replace(new RegExp(`\\b${raw.blank.word}\\b`), 'blank')} Which word is missing?`, raw.blank.word,
    pick(STORIES.filter(x => x.blank.word !== raw.blank.word).map(x => x.blank.word), 2), { read: cap.replace(new RegExp(`\\b${raw.blank.word}\\b`), '_____') });
  return [...storyBlock(s), fill];
});
const kv = (letters: string) => K_VERSES.filter((_, i) => letters.includes(ABC[i].letter));
const kVerses = (letters: string) => () => shuffle([...kv(letters).map(v => verseFill(v, K_VERSES)), ...pick(kv(letters), 3).map(verseOrder)]);
const kRefs = (letters: string) => () => shuffle([...pick(kv(letters), 5).map(v => verseRef(v, K_VERSES)), ...pick(kv(letters), 3).map(v => verseFill(v, K_VERSES))]);
const abcNext = (): Item => { const i = Math.floor(Math.random() * 25), v = ABC[i], n = ABC[i + 1]; return mc(`${v.text} Which verse comes next in the ABCs?`, n.text, pick(ABC.filter(x => x !== n && x !== v).map(x => x.text), 2)); };
const kQs = (): Item[] => pick(QUESTIONS, 8).map(q => qItem([q.q, q.a, q.wrong]));

const K_BIBLE: Unit[] = [
  { id: 'kb-1', title: 'In the Beginning', levels: [
    L('bk1', 'Verses A B C', kVerses('ABC')),
    L('bk2', 'Creation, Adam and Eve', kStory('Creation', 'Adam and Eve')),
    L('bk3', 'Verses D E F G', kVerses('DEFG')),
    L('bk4', 'Noah and Abraham', kStory('Noah', 'Abraham')),
    L('bk5', 'Verses H I J K', kVerses('HIJK')),
    L('bk6', 'Joseph and Moses', kStory('Joseph', 'Moses')),
  ] },
  { id: 'kb-2', title: "God's People", levels: [
    L('bk7', 'Verses L M N O', kVerses('LMNO')),
    L('bk8', 'Jericho and Samuel', kStory('Joshua and Jericho', 'Samuel')),
    L('bk9', 'Verses P Q R S', kVerses('PQRS')),
    L('bk10', 'David and Daniel', kStory('David and Goliath', 'Daniel')),
    L('bk11', 'Verses T U V W', kVerses('TUVW')),
    L('bk12', 'Jonah and Esther', kStory('Jonah', 'Esther')),
  ] },
  { id: 'kb-3', title: 'The Life of Jesus', levels: [
    L('bk13', 'Verses X Y Z', kVerses('XYZ')),
    L('bk14', 'Christmas, boy Jesus', kStory('Christmas', 'The boy Jesus')),
    L('bk15', 'Where is it? A to G', kRefs('ABCDEFG')),
    L('bk16', 'The storm, 5,000 fed', kStory('Jesus calms the storm', 'Jesus feeds the five thousand')),
    L('bk17', 'Where is it? H to N', kRefs('HIJKLMN')),
    L('bk18', 'Zacchaeus, Bartimaeus', kStory('Zacchaeus', 'Blind Bartimaeus')),
    L('bk19', 'Where is it? O to U', kRefs('OPQRSTU')),
    L('bk20', 'Lost sheep, Samaritan', kStory('The lost sheep', 'The good Samaritan')),
    L('bk21', 'Where is it? V to Z', kRefs('VWXYZ')),
    L('bk22', 'Easter, back to heaven', kStory('Easter', 'Jesus goes back to heaven')),
  ] },
  { id: 'kb-4', title: 'Review', levels: [
    L('bk23', 'ABC order', () => Array.from({ length: 8 }, abcNext)),
    L('bk24', 'Bible questions', kQs),
    L('bk25', 'Bible champion', () => [...shuffle([...pick(K_VERSES, 2).map(v => verseRef(v, K_VERSES)), ...pick(K_VERSES, 2).map(v => verseFill(v, K_VERSES)), abcNext(), abcNext(), ...kQs().slice(0, 2)]), ...storyBlock(pick(K_STORIES, 1)[0])]),
  ] },
];

/* ---------- 1st grade ---------- */
const G1_VERSES: MV[] = [
  mv('Genesis 1:1', 'In the beginning God created the heaven and the earth.', 'created'),
  mv('Psalm 56:3', 'What time I am afraid, I will trust in thee.', 'trust'),
  mv('John 14:15', 'If ye love me, keep my commandments.', 'commandments'),
  mv('Psalm 118:24', 'This is the day which the Lord hath made; we will rejoice and be glad in it.', 'rejoice'),
  mv('1 John 4:19', 'We love him, because he first loved us.', 'first'),
  mv('Ephesians 4:32', "And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you.", 'kind'),
  mv('Psalm 119:105', 'Thy word is a lamp unto my feet, and a light unto my path.', 'lamp'),
  mv('Proverbs 17:17', 'A friend loveth at all times.', 'friend'),
  mv('Luke 2:11', 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.', 'Saviour'),
  mv('John 3:16', 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', 'loved'),
  mv('Psalm 46:1', 'God is our refuge and strength, a very present help in trouble.', 'refuge'),
  mv('Philippians 4:13', 'I can do all things through Christ which strengtheneth me.', 'Christ'),
  mv('Colossians 3:20', 'Children, obey your parents in all things: for this is well pleasing unto the Lord.', 'obey'),
  mv('1 Peter 5:7', 'Casting all your care upon him; for he careth for you.', 'care'),
  mv('Matthew 28:6', 'He is not here: for he is risen, as he said.', 'risen'),
  mv('Matthew 19:14', 'Suffer little children, and forbid them not, to come unto me: for of such is the kingdom of heaven.', 'children'),
];
const G1_STORIES: St[] = [
  { title: 'Cain and Abel', steps: [
    ['🌾', 'Cain was a farmer. Abel kept sheep.', 'Adam and Eve had two sons. Cain grew crops, and Abel took care of sheep.'],
    ['🎁', 'Both brothers brought gifts to God.', 'Abel brought God his very best lamb, with a heart of faith. Cain brought some of his crops.'],
    ['😠', 'Cain was angry and jealous.', 'God was pleased with Abel and his gift, but not with Cain. Cain grew angry and jealous.'],
    ['💔', 'Cain hurt his brother.', 'Cain let his anger win, and he hurt his brother. God punished Cain, but still showed him mercy.'],
  ], qs: [['What did Abel give to God?', 'His best lamb.', ['Some old bread.', 'A gold coin.']], ['What feeling did Cain let win?', 'Anger.', ['Joy.', 'Kindness.']]] },
  { title: 'The tower of Babel', steps: [
    ['🧱', 'People made bricks for a tall tower.', 'Long ago everyone spoke one language. They said, let us build a tower up to heaven and make a great name for ourselves.'],
    ['🏗️', 'They were proud.', 'They wanted to be great without God. Their hearts were full of pride.'],
    ['🗣️', 'God mixed up their words.', 'God came down and mixed up their language. Suddenly no one could understand anyone else!'],
    ['🌍', 'People spread over the earth.', 'They stopped building and moved all over the earth. The place was called Babel.'],
  ], qs: [['Why did the people build the tower?', 'To make a name for themselves.', ['To see the stars.', 'To hide from rain.']], ['What did God do to stop them?', 'Mixed up their language.', ['Sent a flood.', 'Sent a lion.']]] },
  { title: 'Jacob and Esau', steps: [
    ['👦', 'Isaac had twin sons.', 'Isaac and Rebekah had twin boys. Esau was a hunter. Jacob liked to stay near the tents.'],
    ['🍲', 'Esau traded his birthright for soup.', 'One day Esau came home hungry. Jacob said, give me your birthright, and I will give you soup. Esau traded it away.'],
    ['🧥', 'Jacob tricked his father.', 'Later, Jacob dressed like Esau and tricked his old father into giving him the blessing.'],
    ['🤗', 'The brothers made peace.', 'Esau was very angry, and Jacob ran away. Many years later, the brothers met again and hugged.'],
  ], qs: [['What did Esau trade his birthright for?', 'A bowl of soup.', ['A new coat.', 'A camel.']], ['How did the story end?', 'The brothers hugged and made peace.', ['They never met again.', 'Jacob stayed lost.']]] },
  { title: 'Baby Moses', steps: [
    ['👑', 'Pharaoh was cruel to God\'s people.', 'In Egypt, the cruel king, Pharaoh, made God\'s people slaves. He even wanted to take their baby boys.'],
    ['🧺', 'Moses\' mother hid him in a basket.', 'One mother hid her baby boy. Then she put him in a basket and set it in the tall grass by the river.'],
    ['👀', 'Miriam watched over him.', 'His big sister, Miriam, watched to see what would happen.'],
    ['👸', 'A princess found the baby.', 'Pharaoh\'s daughter found the basket. She named the baby Moses, and Miriam brought his own mother to care for him.'],
  ], qs: [['Where did Moses\' mother put him?', 'In a basket by the river.', ['In a tree.', 'In a cave.']], ['Who watched over the basket?', 'His sister Miriam.', ['A soldier.', 'Pharaoh.']]] },
  { title: 'The Red Sea', steps: [
    ['🚶', 'God\'s people left Egypt.', 'After many plagues, Pharaoh let God\'s people go. Moses led them out of Egypt.'],
    ['🐎', 'Pharaoh\'s army chased them.', 'Then Pharaoh changed his mind and chased them with chariots. The people were trapped by the sea!'],
    ['🌊', 'God split the sea.', 'Moses held out his rod. God sent a strong wind, and the water parted. The people walked through on dry ground.'],
    ['🎶', 'The people sang to God.', 'When the army followed, the water came back. God\'s people were safe, and they sang praises to God.'],
  ], qs: [['How did the people cross the sea?', 'God parted the water.', ['They swam.', 'They built a bridge.']], ['What did the people do when they were safe?', 'Sang praises to God.', ['Went back to Egypt.', 'Built a tower.']]] },
  { title: 'Manna from heaven', steps: [
    ['🏜️', 'The people were hungry in the desert.', 'In the hot desert, the people grumbled. We are hungry, they said.'],
    ['🍞', 'God sent manna each morning.', 'Every morning God sent bread from heaven called manna. It tasted like wafers made with honey.'],
    ['🧺', 'They gathered just enough.', 'God said to gather only what they needed each day. If they kept extra, it spoiled.'],
    ['🛌', 'On the sabbath they rested.', 'On the sixth day they gathered twice as much, so they could rest on the sabbath. God took care of them for forty years.'],
  ], qs: [['What was manna?', 'Bread God sent from heaven.', ['A kind of fish.', 'A desert flower.']], ['What happened if they kept extra manna?', 'It spoiled.', ['It turned to gold.', 'It grew bigger.']]] },
  { title: 'The Ten Commandments', steps: [
    ['⛰️', 'Moses went up Mount Sinai.', 'God called Moses up the mountain. There was thunder, lightning, and smoke.'],
    ['📜', 'God wrote His laws on stone.', 'God gave Moses ten commandments, written on tablets of stone by God Himself.'],
    ['❤️', 'Love God first.', 'The first commandments teach us to love God most of all and worship only Him.'],
    ['🤝', 'Love other people too.', 'The others teach us to honor our parents, tell the truth, and not steal or be jealous.'],
  ], qs: [['Where did God give the commandments?', 'On Mount Sinai.', ['In a boat.', 'In Egypt.']], ['What were they written on?', 'Tablets of stone.', ['Paper.', 'Sand.']]] },
  { title: 'Ruth', steps: [
    ['😢', 'Naomi lost her husband and sons.', 'Naomi was very sad. Her husband and her two sons had died.'],
    ['🚶‍♀️', 'Ruth stayed with Naomi.', 'Her daughter-in-law Ruth said, where you go, I will go. Your God will be my God.'],
    ['🌾', 'Ruth gathered grain.', 'In Bethlehem, Ruth worked hard picking up grain in the field of a kind man named Boaz.'],
    ['💍', 'Boaz married Ruth.', 'Boaz married Ruth. Their great-grandson was King David, and Jesus came from their family!'],
  ], qs: [['What did Ruth promise Naomi?', 'Where you go, I will go.', ['I will go home.', 'I will be a queen.']], ['Who did Ruth marry?', 'Boaz.', ['David.', 'Samuel.']]] },
  { title: 'Gideon', steps: [
    ['😨', 'Gideon was afraid.', 'Enemies were hurting God\'s people. An angel told Gideon, the Lord is with you, mighty man!'],
    ['🔢', 'God made his army small.', 'Gideon had thirty-two thousand men, but God said that was too many. God left him only three hundred.'],
    ['🎺', 'Trumpets, jars, and torches.', 'At night, the men blew trumpets, broke their jars, and held up torches.'],
    ['🏃', 'The enemy ran away.', 'The enemy got so mixed up that they ran away. Everyone knew God had won the battle.'],
  ], qs: [['How many men did God leave Gideon?', 'Three hundred.', ['Ten thousand.', 'Twelve.']], ['Why did God make the army small?', 'So everyone would know God won.', ['To save food.', 'Because Gideon was tired.']]] },
  { title: 'Elijah and the ravens', steps: [
    ['☀️', 'No rain fell.', 'Wicked King Ahab worshiped idols. God sent Elijah to say there would be no rain.'],
    ['🐦‍⬛', 'Ravens brought Elijah food.', 'God told Elijah to hide by a brook. Every morning and evening, ravens brought him bread and meat.'],
    ['🏺', 'The widow\'s flour did not run out.', 'Later, a poor widow shared her last bread with Elijah. God made her flour and oil last and last.'],
    ['🙏', 'God always provides.', 'Day after day, God gave them all they needed.'],
  ], qs: [['Who brought Elijah food by the brook?', 'Ravens.', ['Lions.', 'Soldiers.']], ['What did God do for the widow?', 'Made her flour and oil last.', ['Gave her a palace.', 'Sent her a camel.']]] },
  { title: 'Fire on Mount Carmel', steps: [
    ['🗿', 'People were praying to Baal.', 'The people followed a false god named Baal. Elijah said, let us see who is the true God.'],
    ['📣', 'Baal\'s prophets shouted all day.', 'The prophets of Baal shouted and danced all day, but nothing happened.'],
    ['💧', 'Elijah poured water on his altar.', 'Elijah built an altar and soaked it with water three times.'],
    ['🔥', 'God sent fire from heaven!', 'Elijah prayed, and God sent fire that burned up everything, even the water. The people cried, the Lord, He is God!'],
  ], qs: [['What did Elijah pour on his altar?', 'Water.', ['Oil.', 'Sand.']], ['What did the people shout?', 'The Lord, He is God!', ['Baal is king!', 'We are tired!']]] },
  { title: 'Naaman is healed', steps: [
    ['⚔️', 'Naaman was a sick army captain.', 'Naaman was a great captain, but he had a terrible skin sickness called leprosy.'],
    ['👧', 'A little girl told him about God.', 'A young servant girl said, the prophet in Israel could heal him!'],
    ['🏞️', 'Elisha said, wash seven times.', 'The prophet Elisha said, go wash in the Jordan River seven times. Naaman was angry at first.'],
    ['✨', 'Naaman was healed.', 'At last he obeyed. After the seventh time, his skin was like a little child\'s. He praised the God of Israel.'],
  ], qs: [['Who told Naaman about the prophet?', 'A little servant girl.', ['The king.', 'His horse.']], ['How many times did he wash in the river?', 'Seven.', ['Two.', 'Twelve.']]] },
  { title: 'John the Baptist', steps: [
    ['🏜️', 'John preached in the wilderness.', 'John lived in the wilderness. He wore camel hair and ate locusts and wild honey.'],
    ['📢', 'He said, turn from your sins.', 'He told people, turn away from your sins, because the Saviour is coming!'],
    ['🌊', 'John baptized Jesus.', 'Jesus came to the Jordan River, and John baptized Him.'],
    ['🕊️', 'God spoke from heaven.', 'The Spirit came down like a dove, and God said, this is my beloved Son.'],
  ], qs: [['What did John eat?', 'Locusts and wild honey.', ['Pizza.', 'Fish and bread.']], ['What came down like a dove?', 'The Holy Spirit.', ['An angel.', 'A cloud.']]] },
  { title: 'Through the roof', steps: [
    ['🛏️', 'A man could not walk.', 'A man could not walk. His four friends carried him on a mat to see Jesus.'],
    ['🏠', 'The house was too crowded.', 'So many people were in the house that they could not get in the door.'],
    ['🔨', 'They opened the roof.', 'The friends climbed up, made a hole in the roof, and lowered their friend down to Jesus.'],
    ['🚶', 'Jesus healed him.', 'Jesus forgave his sins and said, get up and walk. The man picked up his mat and walked home!'],
  ], qs: [['How did the friends get the man to Jesus?', 'Through the roof.', ['Through a window.', 'On a boat.']], ['What did Jesus do first?', 'Forgave his sins.', ['Sent him away.', 'Gave him money.']]] },
  { title: 'Lazarus', steps: [
    ['🤒', 'Lazarus was sick.', 'Jesus\' friend Lazarus was very sick. His sisters Mary and Martha sent for Jesus.'],
    ['⚰️', 'Lazarus died.', 'By the time Jesus came, Lazarus had been dead for four days.'],
    ['😢', 'Jesus wept.', 'Jesus saw everyone crying, and Jesus wept too. He loved His friends.'],
    ['🙌', 'Jesus raised Lazarus.', 'Jesus said, Lazarus, come forth! And Lazarus walked out of the tomb, alive!'],
  ], qs: [['Who were Lazarus\' sisters?', 'Mary and Martha.', ['Ruth and Naomi.', 'Sarah and Rebekah.']], ['What did Jesus say at the tomb?', 'Lazarus, come forth!', ['Go to sleep.', 'Be quiet.']]] },
  { title: 'Paul meets Jesus', steps: [
    ['😡', 'Saul hurt Christians.', 'Saul did not believe in Jesus. He put Christians in jail.'],
    ['💡', 'A bright light from heaven.', 'On the road to Damascus, a bright light flashed. Jesus said, Saul, why are you against me?'],
    ['🙈', 'Saul was blind for three days.', 'Saul could not see. His friends led him into the city, and he prayed.'],
    ['✝️', 'Saul became Paul, a missionary.', 'God healed his eyes, and Saul trusted Jesus. He became Paul and told the whole world about Jesus.'],
  ], qs: [['Where was Saul going?', 'Damascus.', ['Egypt.', 'Bethlehem.']], ['What did Paul do after he believed?', 'Told the world about Jesus.', ['Became a king.', 'Built a boat.']]] },
];
const g1s = (...t: string[]) => () => t.flatMap(n => storyBlock(G1_STORIES.find(s => s.title === n)!));
const g1v = (...refs: string[]) => () => verseSet(G1_VERSES.filter(v => refs.includes(v.ref)), G1_VERSES, 1);
const G1_FACTS: Q[] = [
  ['How many books are in the Bible?', '66', ['12', '100']], ['What are the two parts of the Bible?', 'Old and New Testament', ['Short and long', 'Front and back']],
  ['What is the first book of the Bible?', 'Genesis', ['Matthew', 'Psalms']], ['What is the last book of the Bible?', 'Revelation', ['Genesis', 'John']],
  ['Who made everything?', 'God', ['Adam', 'Moses']], ['How many days did God take to make the world?', 'Six, then He rested', ['Ten', 'One']],
  ['Who is God\'s Son?', 'Jesus', ['Moses', 'David']], ['Where was Jesus born?', 'Bethlehem', ['Egypt', 'Rome']],
  ['How many disciples did Jesus choose?', 'Twelve', ['Seven', 'Forty']], ['What is it called when we talk to God?', 'Prayer', ['Singing', 'Reading']],
  ['What is sin?', 'Disobeying God', ['Being tired', 'Being little']], ['Why did Jesus die on the cross?', 'To pay for our sins', ['Because He was weak', 'To become king of Rome']],
];
const G1_BIBLE: Unit[] = [
  { id: 'g1b-1', title: 'Beginnings', levels: [
    L('b1a', 'God created', g1v('Genesis 1:1', 'Psalm 56:3')), L('b1b', 'Cain, Abel and Babel', g1s('Cain and Abel', 'The tower of Babel')),
    L('b1c', 'Love and joy', g1v('John 14:15', 'Psalm 118:24')), L('b1d', 'Jacob and Esau', g1s('Jacob and Esau')),
    L('b1e', 'First five books', () => shuffle([...Array.from({ length: 5 }, () => bookNext(OT, 5)), bookTiles(OT, 0, 5), bookTiles(OT, 0, 3)])),
  ] },
  { id: 'g1b-2', title: 'Out of Egypt', levels: [
    L('b1f', 'Kind words', g1v('1 John 4:19', 'Ephesians 4:32')), L('b1g', 'Baby Moses, Red Sea', g1s('Baby Moses', 'The Red Sea')),
    L('b1h', 'A lamp for my feet', g1v('Psalm 119:105', 'Proverbs 17:17')), L('b1i', 'Manna, Ten Commandments', g1s('Manna from heaven', 'The Ten Commandments')),
    L('b1j', 'Bible basics', () => facts(G1_FACTS)),
  ] },
  { id: 'g1b-3', title: 'Heroes of Faith', levels: [
    L('b1k', 'A Saviour is born', g1v('Luke 2:11', 'John 3:16')), L('b1l', 'Ruth and Gideon', g1s('Ruth', 'Gideon')),
    L('b1m', 'Help in trouble', g1v('Psalm 46:1', 'Philippians 4:13')), L('b1n', 'Elijah', g1s('Elijah and the ravens', 'Fire on Mount Carmel')),
    L('b1o', 'Naaman', g1s('Naaman is healed')),
  ] },
  { id: 'g1b-4', title: 'Jesus and His Church', levels: [
    L('b1p', 'Obey and trust', g1v('Colossians 3:20', '1 Peter 5:7')), L('b1q', 'John and the roof', g1s('John the Baptist', 'Through the roof')),
    L('b1r', 'He is risen', g1v('Matthew 28:6', 'Matthew 19:14')), L('b1s', 'Lazarus and Paul', g1s('Lazarus', 'Paul meets Jesus')),
    L('b1t', 'The Gospels', () => shuffle([...Array.from({ length: 4 }, () => bookNext(NT, 4)), bookTiles(NT, 0, 4), bookTiles(NT, 0, 4), bookTestament(), bookTestament()])),
    L('b1u', '1st grade review', () => shuffle([...pick(G1_VERSES, 3).map(v => verseFill(v, G1_VERSES)), ...pick(G1_VERSES, 2).map(v => verseRef(v, G1_VERSES)), ...facts(G1_FACTS, 3)]).concat(storyBlock(pick(G1_STORIES, 1)[0]))),
  ] },
];

/* ---------- 2nd grade: longer stories, "why" questions, books of the Bible ---------- */
const G2_VERSES: MV[] = [
  mv('Joshua 1:9', 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.', 'courage'),
  mv('Psalm 119:11', 'Thy word have I hid in mine heart, that I might not sin against thee.', 'hid'),
  mv('Proverbs 3:5', 'Trust in the Lord with all thine heart; and lean not unto thine own understanding.', 'lean'),
  mv('1 Thessalonians 5:18', 'In every thing give thanks: for this is the will of God in Christ Jesus concerning you.', 'thanks'),
  mv('Romans 6:23', 'For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.', 'gift'),
  mv('1 John 1:9', 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.', 'confess'),
  mv('Matthew 5:16', 'Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.', 'shine'),
  mv('Galatians 6:2', "Bear ye one another's burdens, and so fulfil the law of Christ.", 'burdens'),
  mv('Psalm 139:14', 'I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works.', 'wonderfully'),
  mv('John 14:6', 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.', 'way'),
  mv('Hebrews 13:8', 'Jesus Christ the same yesterday, and to day, and for ever.', 'same'),
  mv('Proverbs 15:1', 'A soft answer turneth away wrath: but grievous words stir up anger.', 'soft'),
  mv('Isaiah 40:31', 'But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles.', 'eagles'),
  mv('Mark 16:15', 'And he said unto them, Go ye into all the world, and preach the gospel to every creature.', 'gospel'),
  mv('Psalm 23:1', 'The Lord is my shepherd; I shall not want.', 'shepherd'),
  mv('Micah 6:8', 'He hath shewed thee, O man, what is good; and what doth the Lord require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?', 'mercy'),
];
const G2_STORIES: St[] = [
  { title: 'Twelve spies', steps: [
    ['🗺️', 'Moses sent twelve spies.', 'God\'s people reached the edge of the land God promised them. Moses sent twelve men to spy it out.'],
    ['🍇', 'The land was rich.', 'They came back carrying a cluster of grapes so big it took two men to carry it.'],
    ['😰', 'Ten spies were afraid.', 'But ten spies said, the people there are giants! We look like grasshoppers next to them.'],
    ['💪', 'Joshua and Caleb trusted God.', 'Joshua and Caleb said, God is with us. We can take the land!'],
    ['⏳', 'The people wandered forty years.', 'The people listened to the fearful spies. So they wandered in the desert forty years, but Joshua and Caleb later entered the land.'],
  ], qs: [['Which two spies trusted God?', 'Joshua and Caleb.', ['Moses and Aaron.', 'Cain and Abel.']], ['Why did the people wander for forty years?', 'They did not trust God.', ['They got lost on purpose.', 'The map was wrong.'], 'They believed the fearful report instead of God\'s promise.'], ['What does this story teach?', 'Trust God even when things look hard.', ['Always listen to the biggest group.', 'Giants always win.']]] },
  { title: 'Deborah', steps: [
    ['🌴', 'Deborah judged Israel.', 'Deborah was a wise judge. She sat under a palm tree and helped people settle their problems.'],
    ['📩', 'God gave a message to Barak.', 'God told Deborah to send Barak to fight the enemy army of Sisera, with its nine hundred iron chariots.'],
    ['🙋‍♀️', 'Barak asked Deborah to come.', 'Barak said, I will only go if you go with me. So Deborah went.'],
    ['⛈️', 'God sent a storm.', 'God sent a storm, and the chariots got stuck in the mud. Israel won the battle.'],
    ['🎵', 'They sang a song of praise.', 'Deborah and Barak sang a song, giving God the glory.'],
  ], qs: [['What did Deborah do?', 'She was a judge who helped God\'s people.', ['She built boats.', 'She was a queen of Egypt.']], ['How did the enemy chariots get stuck?', 'God sent a storm and mud.', ['They ran out of gas.', 'The horses fell asleep.']], ['Who got the glory?', 'God.', ['Barak.', 'Sisera.']]] },
  { title: 'Hannah and Samuel', steps: [
    ['😢', 'Hannah had no children.', 'Hannah was very sad because she had no children.'],
    ['🙏', 'Hannah prayed with all her heart.', 'At the temple she prayed so hard her lips moved without sound. She promised to give her son to serve God.'],
    ['👶', 'God gave her Samuel.', 'God answered her prayer, and she named her baby Samuel, which sounds like heard by God.'],
    ['🏛️', 'Samuel served at the temple.', 'When Samuel was older, Hannah kept her promise and brought him to serve with Eli the priest.'],
    ['👂', 'Speak, Lord, I am listening.', 'One night God called Samuel. Samuel said, speak, for thy servant heareth.'],
  ], qs: [['What did Hannah promise God?', 'Her son would serve God.', ['She would build a temple.', 'She would move away.']], ['Did Hannah keep her promise?', 'Yes, she brought Samuel to the temple.', ['No, she forgot.', 'She changed her mind.']], ['What did Samuel say when God called?', 'Speak, for thy servant heareth.', ['Not now.', 'Who is there?']]] },
  { title: 'David and Jonathan', steps: [
    ['🤝', 'Jonathan loved David like a brother.', 'King Saul\'s son, Jonathan, became David\'s best friend. He gave David his robe and his sword.'],
    ['😠', 'King Saul was jealous.', 'King Saul grew jealous of David and wanted to hurt him.'],
    ['🏹', 'Jonathan warned David with arrows.', 'Jonathan shot arrows past a boy in the field. It was a secret signal: David, run!'],
    ['😢', 'The friends said goodbye.', 'David and Jonathan cried and promised to be kind to each other\'s families forever.'],
    ['🦽', 'David was kind to Jonathan\'s son.', 'Years later, King David kept his promise and cared for Jonathan\'s son, Mephibosheth, who could not walk.'],
  ], qs: [['How did Jonathan warn David?', 'With a secret arrow signal.', ['With a letter.', 'With a loud horn.']], ['How did David keep his promise?', 'He was kind to Jonathan\'s son.', ['He built a statue.', 'He gave away his crown.']], ['What makes a true friend?', 'Loyalty and kindness.', ['Having the most toys.', 'Always winning.']]] },
  { title: 'Wise King Solomon', steps: [
    ['🌙', 'God asked Solomon what he wanted.', 'God came to young King Solomon in a dream and said, ask what I shall give thee.'],
    ['🧠', 'Solomon asked for wisdom.', 'Solomon did not ask for riches. He asked for wisdom to lead God\'s people well.'],
    ['👶', 'Two women argued over a baby.', 'Two women came to the king. Each said the baby was hers.'],
    ['⚔️', 'Solomon found the real mother.', 'Solomon said, divide the baby. The real mother cried, no! Give her the baby! So Solomon knew who loved the child.'],
    ['👑', 'God gave him much more.', 'God was pleased and gave Solomon wisdom, riches, and honor too.'],
  ], qs: [['What did Solomon ask God for?', 'Wisdom.', ['Gold.', 'A long life.']], ['How did Solomon know the real mother?', 'She loved the baby too much to let it be hurt.', ['She was taller.', 'She was older.']], ['Where does true wisdom come from?', 'God.', ['Being rich.', 'Being king.']]] },
  { title: 'The fiery furnace', steps: [
    ['🗿', 'The king built a gold statue.', 'King Nebuchadnezzar built a giant gold statue and told everyone to bow down to it.'],
    ['🙅', 'Three friends would not bow.', 'Shadrach, Meshach, and Abednego worshiped only God. They would not bow.'],
    ['🔥', 'They were thrown into the fire.', 'The angry king made the furnace seven times hotter and had them thrown in.'],
    ['👥', 'A fourth man walked with them.', 'The king looked and saw four men walking in the fire! One looked like the Son of God.'],
    ['✨', 'Not even their hair was burned.', 'They came out without even the smell of smoke. The king praised their God.'],
  ], qs: [['Why wouldn\'t the friends bow?', 'They worshiped only God.', ['They were too tired.', 'They did not see it.']], ['How many men did the king see in the fire?', 'Four.', ['Three.', 'One.']], ['What does this story teach?', 'Obey God even when it is hard.', ['Always do what everyone else does.', 'Fire is not hot.']]] },
  { title: 'Nehemiah builds the wall', steps: [
    ['🍷', 'Nehemiah served the king.', 'Nehemiah served the king of Persia. He was sad because Jerusalem\'s walls were broken down.'],
    ['🙏', 'He prayed, then asked the king.', 'Nehemiah prayed to God, then asked the king if he could go rebuild. The king said yes!'],
    ['🧱', 'Everyone helped build.', 'Families worked side by side, each fixing the part of the wall near their house.'],
    ['🛡️', 'They worked and watched.', 'Enemies made fun of them and threatened them. So they built with one hand and held a weapon with the other.'],
    ['🎉', 'The wall was done in 52 days.', 'They finished the wall in only fifty-two days, and everyone knew God had helped them.'],
  ], qs: [['What did Nehemiah do before asking the king?', 'He prayed.', ['He packed.', 'He ran away.']], ['How long did it take to build the wall?', 'Fifty-two days.', ['Seven years.', 'One day.']], ['Why did they finish so fast?', 'God helped them and they worked together.', ['The wall was tiny.', 'Robots helped.']]] },
  { title: 'Jesus and Nicodemus', steps: [
    ['🌃', 'Nicodemus came at night.', 'Nicodemus was an important teacher. He came to see Jesus at night.'],
    ['❓', 'Jesus said, you must be born again.', 'Jesus told him, you must be born again to see the kingdom of God.'],
    ['🤔', 'Nicodemus was puzzled.', 'Nicodemus asked, how can a grown man be born again?'],
    ['❤️', 'God so loved the world.', 'Jesus explained that God so loved the world that He gave His Son, so whoever believes in Him will have everlasting life.'],
    ['🌅', 'Nicodemus later helped bury Jesus.', 'Later, Nicodemus helped take care of Jesus\' body after the cross. He had become a follower.'],
  ], qs: [['When did Nicodemus visit Jesus?', 'At night.', ['At noon.', 'On a boat.']], ['What did Jesus say a person must be?', 'Born again.', ['Rich.', 'Very tall.']], ['What famous verse is in this story?', 'John 3:16.', ['Genesis 1:1.', 'Psalm 23:1.']]] },
  { title: 'The woman at the well', steps: [
    ['🪣', 'A woman came to get water.', 'At noon, a Samaritan woman came to a well. Jesus was resting there.'],
    ['💧', 'Jesus asked for a drink.', 'Jesus asked her for a drink. She was surprised, because Jews and Samaritans did not get along.'],
    ['♾️', 'Jesus offered living water.', 'Jesus said, whoever drinks the water I give will never thirst again. He meant everlasting life.'],
    ['😮', 'Jesus knew all about her.', 'Jesus told her things about her life no stranger could know. He said, I am the Messiah.'],
    ['🏃‍♀️', 'She told her whole town.', 'She left her water jar and ran to tell the town. Many believed in Jesus.'],
  ], qs: [['What did Jesus offer the woman?', 'Living water.', ['A new jar.', 'Gold coins.']], ['What did "living water" mean?', 'Everlasting life.', ['Cold water.', 'A river.']], ['What did she do after meeting Jesus?', 'Told her town about Him.', ['Hid at home.', 'Moved away.']]] },
  { title: 'The prodigal son', steps: [
    ['💰', 'The younger son took his money.', 'A man had two sons. The younger one said, give me my share now. Then he left home.'],
    ['🎉', 'He wasted it all.', 'He spent all his money on wild living until it was gone.'],
    ['🐖', 'He fed pigs and was hungry.', 'He got a job feeding pigs and was so hungry he wanted to eat their food.'],
    ['🏃', 'He went home to say sorry.', 'He thought, I will go home and say, father, I have sinned. His father saw him far away and ran to hug him.'],
    ['🥳', 'The father threw a party.', 'The father gave him a robe and a ring and threw a party. My son was lost and is found!'],
  ], qs: [['What did the son do with his money?', 'Wasted it.', ['Saved it.', 'Gave it to the poor.']], ['How did the father act when his son came home?', 'He ran to hug him.', ['He locked the door.', 'He was angry.']], ['Who is the father in the story like?', 'God, who forgives us.', ['A king.', 'The older brother.']]] },
  { title: 'Ten lepers', steps: [
    ['🧍', 'Ten sick men called to Jesus.', 'Ten men with leprosy stood far away and called, Jesus, have mercy on us!'],
    ['👉', 'Jesus sent them to the priests.', 'Jesus said, go show yourselves to the priests.'],
    ['✨', 'They were healed on the way.', 'As they went, all ten were healed!'],
    ['🙇', 'One came back to say thank you.', 'Only one came back, praising God loudly, and fell at Jesus\' feet to thank Him.'],
    ['❓', 'Where are the other nine?', 'Jesus asked, were there not ten healed? Where are the nine?'],
  ], qs: [['How many were healed?', 'Ten.', ['One.', 'Five.']], ['How many came back to thank Jesus?', 'One.', ['Ten.', 'None.']], ['What does this story teach?', 'Always thank God.', ['Never ask for help.', 'Stay far away.']]] },
  { title: 'Mary and Martha', steps: [
    ['🏠', 'Jesus visited friends.', 'Jesus visited the home of His friends, Mary and Martha.'],
    ['🍳', 'Martha was busy working.', 'Martha rushed around, cooking and cleaning.'],
    ['👂', 'Mary sat and listened.', 'Mary sat at Jesus\' feet, listening to Him teach.'],
    ['😤', 'Martha complained.', 'Martha said, Lord, tell my sister to help me!'],
    ['💛', 'Mary chose the best thing.', 'Jesus said kindly, Martha, you are worried about many things. Mary has chosen the good part.'],
  ], qs: [['What was Mary doing?', 'Listening to Jesus.', ['Cooking.', 'Sleeping.']], ['What was "the good part" Mary chose?', 'Spending time with Jesus.', ['Resting.', 'Eating.']], ['What can we learn?', 'Time with Jesus matters most.', ['Never do chores.', 'Always be busy.']]] },
  { title: 'The Last Supper', steps: [
    ['🧼', 'Jesus washed their feet.', 'At the last supper, Jesus wrapped a towel around Himself and washed His disciples\' feet.'],
    ['🙇', 'Serve one another.', 'He said, I gave you an example. Serve one another like I served you.'],
    ['🍞', 'Bread and cup.', 'Jesus broke bread and shared a cup. He said, do this in remembrance of me.'],
    ['💔', 'Jesus knew what was coming.', 'Jesus told them that one would betray Him, and that He would soon die for them.'],
    ['🌿', 'They went to pray in the garden.', 'Then they sang a hymn and went to the garden to pray.'],
  ], qs: [['What did Jesus wash?', 'His disciples\' feet.', ['The dishes.', 'His robe.']], ['Why did Jesus wash their feet?', 'To show them how to serve.', ['They were muddy from fishing.', 'It was a game.']], ['What do the bread and cup help us remember?', 'Jesus\' death for us.', ['A birthday.', 'A harvest.']]] },
  { title: 'Philip and the traveler', steps: [
    ['😇', 'An angel sent Philip to a road.', 'An angel told Philip, go to the desert road.'],
    ['🛞', 'A man from Ethiopia was reading.', 'A royal officer from Ethiopia was riding in a chariot, reading from Isaiah.'],
    ['📖', 'Philip explained the Scripture.', 'Philip asked, do you understand what you are reading? Then he told him about Jesus.'],
    ['💦', 'The man was baptized.', 'They came to some water, and the man said, here is water! He believed and was baptized.'],
    ['😊', 'He went home rejoicing.', 'The man went on his way, full of joy.'],
  ], qs: [['What book was the man reading?', 'Isaiah.', ['Genesis.', 'Revelation.']], ['What did Philip tell him about?', 'Jesus.', ['Egypt.', 'The weather.']], ['How did the man feel afterward?', 'Full of joy.', ['Angry.', 'Bored.']]] },
  { title: 'Paul and Silas in jail', steps: [
    ['⛓️', 'Paul and Silas were put in jail.', 'Paul and Silas were beaten and locked in jail for preaching about Jesus.'],
    ['🎶', 'They sang at midnight.', 'At midnight, they prayed and sang hymns, and the other prisoners listened.'],
    ['🌍', 'An earthquake opened the doors.', 'Suddenly an earthquake shook the jail. The doors flew open and the chains fell off!'],
    ['😨', 'The jailer was afraid.', 'The jailer asked, what must I do to be saved? They said, believe on the Lord Jesus Christ.'],
    ['🏠', 'His whole family believed.', 'The jailer and his whole family believed and were baptized that night.'],
  ], qs: [['What did Paul and Silas do in jail?', 'Prayed and sang.', ['Cried all night.', 'Tried to dig out.']], ['What did the jailer ask?', 'What must I do to be saved?', ['Where is my key?', 'Who are you?']], ['What does this story teach?', 'Praise God even in hard times.', ['Jails are fun.', 'Never preach.']]] },
  { title: 'Shipwreck', steps: [
    ['⛵', 'Paul sailed to Rome as a prisoner.', 'Paul was sent to Rome as a prisoner on a big ship.'],
    ['🌪️', 'A terrible storm hit.', 'A huge storm blew for many days. Everyone thought they would die.'],
    ['😇', 'An angel promised safety.', 'Paul said, take heart! An angel told me God will keep every one of us alive.'],
    ['🏝️', 'They swam to an island.', 'The ship broke apart, but all 276 people made it safely to the island of Malta.'],
    ['🐍', 'A snake bit Paul, but he was fine.', 'A snake bit Paul\'s hand, but he shook it into the fire and was not hurt. Many on the island heard about Jesus.'],
  ], qs: [['Where was Paul going?', 'Rome.', ['Egypt.', 'Bethlehem.']], ['How many people were saved?', 'All of them.', ['Only Paul.', 'Half of them.']], ['What did Paul trust?', 'God\'s promise.', ['The ship\'s captain.', 'Good weather.']]] },
];
const g2s = (...t: string[]) => () => t.flatMap(n => storyBlock(G2_STORIES.find(s => s.title === n)!));
const g2v = (...refs: string[]) => () => verseSet(G2_VERSES.filter(v => refs.includes(v.ref)), G2_VERSES, 2);
const WHO_SAID: Q[] = [
  ['Who said, "Speak, for thy servant heareth"?', 'Samuel', ['David', 'Moses']], ['Who said, "Where you go, I will go"?', 'Ruth', ['Esther', 'Mary']],
  ['Who said, "Let my people go"?', 'Moses', ['Noah', 'Peter']], ['Who said, "Lazarus, come forth"?', 'Jesus', ['Paul', 'John']],
  ['Who said, "The Lord, He is God"?', 'The people at Mount Carmel', ['The Philistines', 'The Egyptians']], ['Who said, "What must I do to be saved?"', 'The jailer', ['Pharaoh', 'Goliath']],
  ['Who asked God for wisdom?', 'Solomon', ['Saul', 'Samson']], ['Who said, "We can take the land"?', 'Joshua and Caleb', ['The ten spies', 'Aaron and Miriam']],
  ['Who said, "My son was lost and is found"?', 'The father of the prodigal son', ['A shepherd', 'A king']], ['Who said, "Here is water"?', 'The man from Ethiopia', ['Philip', 'Peter']],
];
const G2_BIBLE: Unit[] = [
  { id: 'g2b-1', title: 'Courage and Trust', levels: [
    L('b2a', 'Be strong', g2v('Joshua 1:9', 'Psalm 119:11')), L('b2b', 'Spies and Deborah', g2s('Twelve spies', 'Deborah')),
    L('b2c', 'Trust and thanks', g2v('Proverbs 3:5', '1 Thessalonians 5:18')), L('b2d', 'Hannah and Samuel', g2s('Hannah and Samuel')),
    L('b2e', 'Law and history books', () => shuffle([...Array.from({ length: 4 }, () => bookNext(OT, 12)), bookTiles(OT, 0, 5), bookTiles(OT, 5, 4), bookTiles(OT, 9, 4), bookBefore(OT, 12)])),
  ] },
  { id: 'g2b-2', title: 'Kings and Prophets', levels: [
    L('b2f', 'The gift of God', g2v('Romans 6:23', '1 John 1:9')), L('b2g', 'David and Jonathan', g2s('David and Jonathan')),
    L('b2h', 'Shine and serve', g2v('Matthew 5:16', 'Galatians 6:2')), L('b2i', 'Solomon and the furnace', g2s('Wise King Solomon', 'The fiery furnace')),
    L('b2j', 'Nehemiah', g2s('Nehemiah builds the wall')),
    L('b2k', 'Poetry and prophets', () => shuffle([...Array.from({ length: 4 }, () => bookNext(OT, 27)), bookTiles(OT, 17, 5), bookTiles(OT, 22, 5), bookTestament(), bookTestament()])),
  ] },
  { id: 'g2b-3', title: 'Jesus Teaches', levels: [
    L('b2l', 'Wonderfully made', g2v('Psalm 139:14', 'John 14:6')), L('b2m', 'Nicodemus and the well', g2s('Jesus and Nicodemus', 'The woman at the well')),
    L('b2n', 'Always the same', g2v('Hebrews 13:8', 'Proverbs 15:1')), L('b2o', 'Prodigal son, ten lepers', g2s('The prodigal son', 'Ten lepers')),
    L('b2p', 'Mary and Martha', g2s('Mary and Martha', 'The Last Supper')),
    L('b2q', 'Who said it?', () => facts(WHO_SAID)),
  ] },
  { id: 'g2b-4', title: 'The Church Grows', levels: [
    L('b2r', 'Wings as eagles', g2v('Isaiah 40:31', 'Mark 16:15')), L('b2s', 'Philip, Paul and Silas', g2s('Philip and the traveler', 'Paul and Silas in jail')),
    L('b2t', 'The Lord is my shepherd', g2v('Psalm 23:1', 'Micah 6:8')), L('b2u', 'Shipwreck', g2s('Shipwreck')),
    L('b2v', 'New Testament books', () => shuffle([...Array.from({ length: 4 }, () => bookNext(NT, 14)), bookTiles(NT, 0, 5), bookTiles(NT, 5, 4), bookTiles(NT, 9, 4)])),
    L('b2w', '2nd grade review', () => shuffle([...pick(G2_VERSES, 3).map(v => verseFill(v, G2_VERSES)), ...pick(G2_VERSES, 2).map(v => verseRef(v, G2_VERSES)), ...facts(WHO_SAID, 2), bookNext(OT), bookNext(NT)]).concat(storyBlock(pick(G2_STORIES, 1)[0]))),
  ] },
];

export const BIBLE: Record<Grade, Unit[]> = { 0: K_BIBLE, 1: G1_BIBLE, 2: G2_BIBLE, 3: G3_BIBLE, 4: G4_BIBLE, 5: G5_BIBLE };
export const bibleCourse = (g: Grade): Course => ({ id: `bible-${g}`, subject: 'bible', grade: g, title: 'Bible', units: BIBLE[g] });
