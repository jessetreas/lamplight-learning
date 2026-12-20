// Bible, 3rd to 5th grade. No picture ordering: children read a passage (retold in our own words),
// then answer questions about what happened, why, what words mean, and what it teaches.
// 3rd grade walks through the Old Testament, 4th through the life of Christ and the prophets,
// 5th through Acts, the letters, and core Bible doctrine.
import { Item, Level, Unit, mc, pick, shuffle } from '../core/types';
import { MV, NT, OT, Pa, Q, bookBefore, bookDivision, bookNext, bookTestament, facts, mv, passageBlock, verseFill, verseFinish, verseRef, verseSet } from './bibleKit';

const L = (id: string, title: string, make: () => Item[]): Level => ({ id, title, make });
const P = (id: string, title: string, ref: string, text: string, qs: Q[]): Pa => ({ id, title, ref, text, qs });
const pas = (list: Pa[], ...ids: string[]) => () => ids.flatMap(id => passageBlock(list.find(p => p.id === id)!));

/* ======================= 3rd grade: the Old Testament story ======================= */
const G3_VERSES: MV[] = [
  mv('Psalm 23:1-2', 'The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters.', 'pastures'),
  mv('Psalm 23:3', "He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.", 'restoreth'),
  mv('Psalm 23:4', 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.', 'valley'),
  mv('Psalm 23:6', 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever.', 'goodness'),
  mv('Psalm 100:1-2', 'Make a joyful noise unto the Lord, all ye lands. Serve the Lord with gladness: come before his presence with singing.', 'gladness'),
  mv('Psalm 100:3', 'Know ye that the Lord he is God: it is he that hath made us, and not we ourselves; we are his people, and the sheep of his pasture.', 'sheep'),
  mv('Psalm 100:4', 'Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.', 'thanksgiving'),
  mv('Genesis 50:20', 'But as for you, ye thought evil against me; but God meant it unto good.', 'good'),
  mv('Exodus 20:3', 'Thou shalt have no other gods before me.', 'other'),
  mv('Deuteronomy 6:5', 'And thou shalt love the Lord thy God with all thine heart, and with all thy soul, and with all thy might.', 'might'),
  mv('Joshua 24:15', 'But as for me and my house, we will serve the Lord.', 'house'),
  mv('1 Samuel 16:7', 'For man looketh on the outward appearance, but the Lord looketh on the heart.', 'heart'),
  mv('Psalm 34:8', 'O taste and see that the Lord is good: blessed is the man that trusteth in him.', 'taste'),
  mv('Proverbs 1:7', 'The fear of the Lord is the beginning of knowledge: but fools despise wisdom and instruction.', 'knowledge'),
];
const G3: Pa[] = [
  P('creation', 'The Days of Creation', 'Genesis 1-2', 'In the beginning there was nothing but God. Then God spoke, and things came to be. On the first day He made light. On the second day He made the sky. On the third day He gathered the waters into seas and made dry land, and He covered the land with plants. On the fourth day He set the sun, moon, and stars in the sky. On the fifth day He filled the seas with fish and the sky with birds. On the sixth day He made the animals, and then He made man and woman in His own image. God looked at all He had made, and it was very good. On the seventh day God rested, not because He was tired, but to set the day apart as holy.', [
    ['On which day did God make people?', 'The sixth day', ['The first day', 'The fourth day', 'The seventh day']],
    ['What does it mean that people are made "in God\'s image"?', 'People are made to reflect God in special ways', ['People look exactly like God', 'People are the same as animals', 'People made themselves']],
    ['Why did God rest on the seventh day?', 'To set the day apart as holy', ['He was very tired', 'He ran out of ideas', 'It was raining']],
    ['How did God create?', 'He spoke, and things came to be', ['He used old parts', 'He asked angels to build', 'It happened by accident']],
  ]),
  P('abraham', 'The Call of Abraham', 'Genesis 12, 15, 22', 'God spoke to a man named Abram who lived in the city of Ur. God said, "Leave your country and your family, and go to a land I will show you. I will make of you a great nation, and in you all the families of the earth will be blessed." Abram did not know where he was going, but he obeyed. Years later God took him outside and said, "Look at the stars. So shall your descendants be." Abram believed God, and God counted his faith as righteousness. God changed his name to Abraham, which means father of many. When Abraham was one hundred years old, God gave him and Sarah a son named Isaac, just as He had promised. Abraham learned that God always keeps His word.', [
    ['What did God ask Abram to do?', 'Leave his home and go where God led', ['Build an ark', 'Become a king', 'Fight a giant']],
    ['What does the name Abraham mean?', 'Father of many', ['Friend of kings', 'Man of the desert', 'Strong warrior']],
    ['"God counted his faith as righteousness." This means God...', 'accepted Abram because he believed', ['paid Abram for working hard', 'counted Abram\'s sheep', 'was angry with Abram']],
    ['Through Abraham\'s family, all the earth would be blessed. Who came from his family to bless the world?', 'Jesus', ['Pharaoh', 'Goliath', 'Nebuchadnezzar']],
  ]),
  P('joseph', 'Joseph: From the Pit to the Palace', 'Genesis 37-50', 'Jacob loved his son Joseph more than his other sons and gave him a coat of many colors. Joseph\'s brothers grew jealous, especially when Joseph dreamed that they would one day bow to him. One day the brothers threw Joseph into a pit and sold him as a slave. In Egypt, Joseph worked hard and honored God, even when he was put in prison for something he did not do. God gave Joseph the ability to explain dreams. When Pharaoh dreamed of seven fat cows and seven thin cows, Joseph explained that seven good years would be followed by seven years of famine. Pharaoh put Joseph in charge of storing food. When the famine came, Joseph\'s brothers came to Egypt to buy grain. Joseph forgave them and said, "You meant evil against me, but God meant it for good."', [
    ['Why were Joseph\'s brothers jealous?', 'Their father loved Joseph more and Joseph had special dreams', ['Joseph was rich', 'Joseph was the oldest', 'Joseph took their sheep']],
    ['What did Pharaoh\'s dream mean?', 'Seven good years, then seven years of famine', ['Cows would rule Egypt', 'A war was coming', 'Joseph would be king']],
    ['What is a famine?', 'A time when there is not enough food', ['A big party', 'A kind of river', 'A flood']],
    ['What did Joseph do when he saw his brothers again?', 'He forgave them', ['He put them in prison', 'He sent them away hungry', 'He sold them as slaves']],
    ['What is the main lesson of Joseph\'s life?', 'God can use even bad things for good', ['Always get revenge', 'Dreams always come true', 'Coats are important']],
  ]),
  P('plagues', 'The Plagues and the Passover', 'Exodus 5-12', 'Moses and Aaron went to Pharaoh and said, "The Lord says, let my people go." But Pharaoh hardened his heart and said no. So God sent ten plagues on Egypt. The Nile River turned to blood. Frogs covered the land. Then came lice, flies, sick animals, sores, hail, locusts, and three days of darkness. Each time, Pharaoh refused. Before the tenth plague, God told each Israelite family to kill a perfect lamb and put its blood on the doorposts of their house. That night, the firstborn in every Egyptian home died, but the Lord passed over every house marked by the blood. At last Pharaoh let the people go. God\'s people still remember that night with a feast called the Passover.', [
    ['How many plagues did God send on Egypt?', 'Ten', ['Seven', 'Three', 'Twelve']],
    ['What did the families put on their doorposts?', 'The blood of a lamb', ['A sign with their name', 'Paint', 'Flowers']],
    ['"Pharaoh hardened his heart" means he...', 'stubbornly refused to obey God', ['got sick', 'became very kind', 'fell asleep']],
    ['The Passover lamb points forward to whom?', 'Jesus, the Lamb of God', ['Moses', 'Pharaoh', 'Aaron']],
  ]),
  P('jericho', 'Joshua and the Walls of Jericho', 'Joshua 1-6', 'After Moses died, God made Joshua the leader of Israel. God told him, "Be strong and of a good courage. I will be with you." The first city in the promised land was Jericho, with tall, thick walls. God gave Joshua a strange plan. For six days the army marched around the city once, with priests blowing trumpets. On the seventh day they marched around seven times. Then the priests gave a long blast on the trumpets, the people shouted, and the walls fell down flat! Before the battle, a woman named Rahab had hidden two Israelite spies because she believed in the true God. Her family was saved, and she became part of God\'s people.', [
    ['How many times did they march around Jericho on the seventh day?', 'Seven times', ['Once', 'Twelve times', 'Forty times']],
    ['Why did the walls fall?', 'God did it when the people obeyed', ['The army used battering rams', 'An earthquake just happened', 'The walls were old']],
    ['Why was Rahab saved?', 'She believed in God and hid the spies', ['She was the queen', 'She ran away', 'She built a boat']],
    ['What does this story teach about obeying God?', 'God\'s way works, even when it seems strange', ['Only big armies win', 'Plans do not matter', 'Shouting solves problems']],
  ]),
  P('samson', 'Samson', 'Judges 13-16', 'During the time of the judges, the Philistines ruled over Israel. God gave a man named Samson amazing strength. He was a Nazirite, set apart to God, and as a sign of this promise his hair was never to be cut. Samson tore apart a lion with his bare hands and defeated many Philistines. But Samson did not always follow God. He loved a woman named Delilah, who was paid by the Philistines to find the secret of his strength. Again and again she begged him, until he told her. While he slept, his hair was cut, and the Lord left him. The Philistines captured him and made him blind. In the end, Samson prayed, "O Lord God, remember me." God gave him strength one last time, and he pushed down the pillars of a Philistine temple.', [
    ['What was the sign of Samson\'s promise to God?', 'His uncut hair', ['A gold ring', 'A special coat', 'A sword']],
    ['Why did Delilah want his secret?', 'The Philistines paid her', ['She wanted to be strong', 'She was curious', 'She wanted to help Israel']],
    ['What was Samson\'s biggest weakness?', 'He did not always follow God', ['He was not strong', 'He was afraid of lions', 'He could not run']],
    ['What did Samson do at the very end?', 'He prayed and God gave him strength', ['He ran away', 'He became king', 'He grew wings']],
  ]),
  P('david', 'David Is Chosen', '1 Samuel 16-17', 'God told Samuel to go to Bethlehem to anoint the next king from the sons of Jesse. When Samuel saw the oldest son, Eliab, who was tall and handsome, he thought, "Surely this is the one." But God said, "Man looks on the outward appearance, but the Lord looks on the heart." Seven sons passed by, and God chose none of them. The youngest, David, was out watching sheep. When David came, God said, "This is he." Samuel poured oil on David\'s head. Later, when the giant Goliath mocked God\'s army, young David said, "You come to me with a sword, but I come to you in the name of the Lord." With one stone from his sling, David defeated the giant.', [
    ['Why didn\'t God choose Eliab?', 'God looks on the heart, not appearance', ['Eliab was too short', 'Eliab was sick', 'Eliab was away']],
    ['What was David doing when Samuel came?', 'Watching sheep', ['Sleeping', 'Fighting', 'Fishing']],
    ['What does "anoint" mean in this story?', 'To pour oil on someone to show God chose them', ['To give someone a crown', 'To wash someone\'s feet', 'To feed someone']],
    ['What gave David courage against Goliath?', 'He trusted the Lord', ['He had heavy armor', 'He was bigger', 'He had an army behind him']],
  ]),
  P('elisha', 'Elijah Goes Up, Elisha Carries On', '2 Kings 2-4', 'The prophet Elijah was getting old, and God was about to take him to heaven. His helper Elisha would not leave his side. Elijah asked, "What shall I do for you before I am taken?" Elisha said, "Let a double portion of your spirit be upon me." Suddenly a chariot of fire and horses of fire appeared, and Elijah went up to heaven in a whirlwind. Elisha picked up Elijah\'s cloak and struck the Jordan River, and the water parted. Elisha served God faithfully. He helped a poor widow by making her one jar of oil fill many jars, so she could pay her debts. He also raised a boy back to life. Elisha showed that God cares for people in their everyday needs.', [
    ['How did Elijah go to heaven?', 'In a whirlwind, with a chariot of fire', ['He walked up a mountain', 'On a boat', 'He fell asleep']],
    ['What did Elisha ask for?', 'A double portion of Elijah\'s spirit', ['Gold', 'A palace', 'A new name']],
    ['What happened when Elisha struck the river with the cloak?', 'The water parted', ['It turned to blood', 'Fish jumped out', 'Nothing happened']],
    ['How did Elisha help the widow?', 'God multiplied her oil so she could pay her debts', ['He gave her a house', 'He made her queen', 'He took her to Egypt']],
  ]),
  P('josiah', 'Josiah, the Boy King', '2 Kings 22-23', 'Josiah became king when he was only eight years old. Many kings before him had led the people to worship idols, but Josiah wanted to please God. When he was older, workers repairing the temple found a dusty scroll. It was the Book of the Law, God\'s Word, which had been lost for years! When the scroll was read to Josiah, he tore his clothes in sorrow, because the people had not been obeying God. Josiah gathered everyone and read God\'s Word aloud to them. Then he promised to obey it with all his heart. He destroyed the idols in the land and led the people in keeping the Passover. The Bible says there was no king before or after him who turned to the Lord with all his heart like Josiah.', [
    ['How old was Josiah when he became king?', 'Eight', ['Thirty', 'Sixteen', 'Two']],
    ['What did the workers find in the temple?', 'The lost Book of the Law', ['A gold crown', 'A hidden door', 'A lamb']],
    ['Why did Josiah tear his clothes?', 'He was sorry the people had disobeyed God', ['He was angry at the workers', 'They were too small', 'It was a game']],
    ['What does Josiah teach us about God\'s Word?', 'It should be read and obeyed', ['It is only for adults', 'It can stay lost', 'It is just old stories']],
  ]),
  P('daniel3', 'Daniel and the Lions', 'Daniel 6', 'Daniel was a captive from Israel who served the king of Persia so well that the king planned to put him over the whole kingdom. The other leaders were jealous. They could find nothing wrong with Daniel, so they tricked the king into making a law: for thirty days, anyone who prayed to any god or man except the king would be thrown to the lions. Daniel knew about the law, but he went home, opened his windows toward Jerusalem, and prayed three times a day, just as he always had. The leaders caught him, and the sad king had to throw Daniel into the lions\' den. The next morning the king ran to the den. Daniel called out, "My God has sent His angel and shut the lions\' mouths!"', [
    ['Why were the other leaders jealous of Daniel?', 'The king planned to put him over the kingdom', ['Daniel was rich', 'Daniel was a lion tamer', 'Daniel was rude']],
    ['What did Daniel do after the law was made?', 'He kept praying to God as always', ['He stopped praying', 'He prayed in secret', 'He ran away']],
    ['How did the king feel about throwing Daniel to the lions?', 'Sad and upset', ['Happy', 'Bored', 'Excited']],
    ['What quality does Daniel show most?', 'Faithfulness to God', ['Laziness', 'Pride', 'Fear']],
  ]),
  P('jonah3', 'Jonah Runs from God', 'Jonah 1-4', 'God told Jonah to go to Nineveh, a wicked city, and warn the people. But Jonah did not want them to be saved, so he got on a ship going the opposite way. God sent a great storm. Jonah told the sailors, "Throw me into the sea, and it will be calm." They did, and God prepared a great fish to swallow Jonah. For three days Jonah prayed inside the fish. Then the fish spit him onto dry land. This time Jonah obeyed and preached in Nineveh. The whole city, from the king down, turned from their sin, and God spared them. Jonah was angry, but God reminded him that He cares about all people, even Israel\'s enemies.', [
    ['Why did Jonah run away?', 'He did not want Nineveh to be saved', ['He was afraid of fish', 'He was too busy', 'He got lost']],
    ['How long was Jonah in the fish?', 'Three days', ['Forty days', 'One hour', 'A year']],
    ['How did Nineveh respond to Jonah\'s message?', 'They turned from their sin', ['They laughed at him', 'They put him in jail', 'They ignored him']],
    ['What does this book teach about God?', 'He cares about all people', ['He only loves some people', 'He forgets sin', 'He gets tired']],
  ]),
  P('esther3', 'Esther Saves Her People', 'Esther 2-8', 'Esther was a young Jewish woman raised by her cousin Mordecai. She became queen of Persia, but she kept her family background a secret. A proud man named Haman hated the Jews, and he tricked the king into signing a law to destroy them all. Mordecai told Esther, "Who knows whether you have come to the kingdom for such a time as this?" Going to the king without being called could mean death. Esther asked all the Jews to fast and pray for three days. Then she bravely went to the king, and he held out his golden scepter to welcome her. At a special dinner, Esther told the king about Haman\'s plan. The king punished Haman and let the Jews defend themselves. God\'s people were saved.', [
    ['Who raised Esther?', 'Her cousin Mordecai', ['The king', 'Haman', 'Her grandmother']],
    ['Why was it dangerous for Esther to see the king?', 'Going without being called could mean death', ['He was always angry', 'The palace was far away', 'She was sick']],
    ['What did Esther do before going to the king?', 'Asked the people to fast and pray', ['Bought a new dress', 'Ran away', 'Wrote a letter to Haman']],
    ['"For such a time as this" means Esther...', 'was placed by God where she could help', ['was late for dinner', 'had a special clock', 'would be queen forever']],
  ]),
  P('return', 'Coming Home: Ezra and the Temple', 'Ezra 1-6', 'Because God\'s people kept worshiping idols, God allowed them to be taken captive to Babylon. But God promised through Jeremiah that after seventy years they would return. Just as God said, King Cyrus of Persia made a law that the Jews could go home and rebuild the temple in Jerusalem. Thousands returned. When the foundation of the temple was laid, the people sang and shouted for joy, while some old men who remembered the first temple wept. Enemies tried to stop the work, and for years nothing was built. Then God sent the prophets Haggai and Zechariah to encourage the people, and they finished the temple. Later, Ezra the scribe came and taught the people God\'s law.', [
    ['How long did God say the captivity would last?', 'Seventy years', ['Seven years', 'Forty days', 'Forever']],
    ['Which king let the Jews go home?', 'Cyrus', ['Pharaoh', 'David', 'Herod']],
    ['Why did some old men weep at the temple foundation?', 'They remembered the first temple', ['They were hurt', 'They were hungry', 'They did not like singing']],
    ['What does this story show about God\'s promises?', 'He keeps them exactly', ['He forgets them', 'He changes them often', 'He only keeps small ones']],
  ]),
];
const G3_FACTS: Q[] = [
  ['Which book tells about creation?', 'Genesis', ['Exodus', 'Psalms', 'Acts']], ['Who led Israel out of Egypt?', 'Moses', ['Joshua', 'David', 'Abraham']],
  ['Who led Israel into the promised land?', 'Joshua', ['Moses', 'Saul', 'Samuel']], ['Who was the first king of Israel?', 'Saul', ['David', 'Solomon', 'Samuel']],
  ['Who built the first temple?', 'Solomon', ['David', 'Moses', 'Nehemiah']], ['What were the leaders between Joshua and the kings called?', 'Judges', ['Pharaohs', 'Apostles', 'Scribes']],
  ['How many tribes did Israel have?', 'Twelve', ['Ten', 'Seven', 'Forty']], ['Where were God\'s people slaves?', 'Egypt', ['Rome', 'Greece', 'Bethlehem']],
  ['Who wrote many of the Psalms?', 'David', ['Moses', 'Jonah', 'Paul']], ['What did God use to lead Israel in the desert?', 'A pillar of cloud and fire', ['A map', 'A star', 'A river']],
  ['Who was swallowed by a great fish?', 'Jonah', ['Daniel', 'Elijah', 'Noah']], ['Where did God give the Ten Commandments?', 'Mount Sinai', ['Mount Carmel', 'Mount Zion', 'Mount Ararat']],
];
const TIMELINE = ['Creation', 'The flood', 'Abraham', 'Joseph in Egypt', 'Moses and the Exodus', 'Joshua in Canaan', 'The judges', 'King David', 'Exile to Babylon', 'Return and rebuilding'];
const whichFirst = (): Item => { const [a, b] = pick(TIMELINE.map((t, i) => [t, i] as const), 2); const first = a[1] < b[1] ? a[0] : b[0]; return mc(`Which happened first: ${a[0]} or ${b[0]}?`, first, [first === a[0] ? b[0] : a[0]]); };
const timelineTiles = (): Item => { const s = Math.floor(Math.random() * 6), ans = TIMELINE.slice(s, s + 4); return { k: 'tiles', say: 'Put these in the order they happened.', answer: ans, tiles: shuffle(ans), joiner: ', ' }; };
const g3v = (...refs: string[]) => () => verseSet(G3_VERSES.filter(v => refs.includes(v.ref)), G3_VERSES, 3);

export const G3_BIBLE: Unit[] = [
  { id: 'g3b-1', title: 'Beginnings', levels: [
    L('b3a', 'Psalm 23, part 1', g3v('Psalm 23:1-2', 'Psalm 23:3')), L('b3b', 'Creation', pas(G3, 'creation')),
    L('b3c', 'Abraham', pas(G3, 'abraham')), L('b3d', 'Psalm 23, part 2', g3v('Psalm 23:4', 'Psalm 23:6')),
    L('b3e', 'Joseph', pas(G3, 'joseph')), L('b3f', 'God meant it for good', g3v('Genesis 50:20', 'Psalm 23:1-2', 'Psalm 23:4')),
  ] },
  { id: 'g3b-2', title: 'A Nation Is Born', levels: [
    L('b3g', 'The Passover', pas(G3, 'plagues')), L('b3h', 'Love the Lord', g3v('Exodus 20:3', 'Deuteronomy 6:5')),
    L('b3i', 'Jericho', pas(G3, 'jericho')), L('b3j', 'Samson', pas(G3, 'samson')),
    L('b3k', 'Me and my house', g3v('Joshua 24:15', '1 Samuel 16:7')),
    L('b3l', 'Old Testament timeline', () => shuffle([...Array.from({ length: 5 }, whichFirst), timelineTiles(), timelineTiles()])),
  ] },
  { id: 'g3b-3', title: 'Kings and Prophets', levels: [
    L('b3m', 'David is chosen', pas(G3, 'david')), L('b3n', 'Psalm 100', g3v('Psalm 100:1-2', 'Psalm 100:3', 'Psalm 100:4')),
    L('b3o', 'Elisha', pas(G3, 'elisha')), L('b3p', 'Josiah', pas(G3, 'josiah')),
    L('b3q', 'Taste and see', g3v('Psalm 34:8', 'Proverbs 1:7')),
    L('b3r', 'Old Testament books', () => shuffle([...Array.from({ length: 5 }, () => bookNext(OT)), bookBefore(OT), bookBefore(OT), bookDivision(), bookDivision()])),
  ] },
  { id: 'g3b-4', title: 'Exile and Return', levels: [
    L('b3s', 'Daniel and the lions', pas(G3, 'daniel3')), L('b3t', 'Jonah', pas(G3, 'jonah3')),
    L('b3u', 'Esther', pas(G3, 'esther3')), L('b3v', 'Coming home', pas(G3, 'return')),
    L('b3w', 'Old Testament facts', () => facts(G3_FACTS, 10)),
    L('b3x', '3rd grade review', () => shuffle([...pick(G3_VERSES, 3).map(v => verseFinish(v, G3_VERSES)), ...pick(G3_VERSES, 2).map(v => verseRef(v, G3_VERSES)), whichFirst(), ...facts(G3_FACTS, 3), bookDivision()]).concat(passageBlock(pick(G3, 1)[0]))),
  ] },
];

/* ======================= 4th grade: the life of Christ ======================= */
const G4_VERSES: MV[] = [
  mv('Matthew 5:3-4', 'Blessed are the poor in spirit: for theirs is the kingdom of heaven. Blessed are they that mourn: for they shall be comforted.', 'comforted'),
  mv('Matthew 5:5-6', 'Blessed are the meek: for they shall inherit the earth. Blessed are they which do hunger and thirst after righteousness: for they shall be filled.', 'meek'),
  mv('Matthew 5:7-9', 'Blessed are the merciful: for they shall obtain mercy. Blessed are the pure in heart: for they shall see God. Blessed are the peacemakers: for they shall be called the children of God.', 'peacemakers'),
  mv('Matthew 6:9-10', 'Our Father which art in heaven, Hallowed be thy name. Thy kingdom come. Thy will be done in earth, as it is in heaven.', 'Hallowed'),
  mv('Matthew 6:11-13', 'Give us this day our daily bread. And forgive us our debts, as we forgive our debtors. And lead us not into temptation, but deliver us from evil.', 'debts'),
  mv('John 1:1', 'In the beginning was the Word, and the Word was with God, and the Word was God.', 'Word'),
  mv('John 1:14', 'And the Word was made flesh, and dwelt among us, full of grace and truth.', 'flesh'),
  mv('Isaiah 53:5', 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.', 'wounded'),
  mv('Isaiah 53:6', 'All we like sheep have gone astray; we have turned every one to his own way; and the Lord hath laid on him the iniquity of us all.', 'astray'),
  mv('Matthew 22:37-39', 'Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind. This is the first and great commandment. And the second is like unto it, Thou shalt love thy neighbour as thyself.', 'neighbour'),
  mv('John 11:25', 'Jesus said unto her, I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live.', 'resurrection'),
  mv('Matthew 28:19-20', 'Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost: teaching them to observe all things whatsoever I have commanded you.', 'nations'),
  mv('Psalm 1:1-2', 'Blessed is the man that walketh not in the counsel of the ungodly, nor standeth in the way of sinners. But his delight is in the law of the Lord; and in his law doth he meditate day and night.', 'meditate'),
  mv('Proverbs 3:6', 'In all thy ways acknowledge him, and he shall direct thy paths.', 'direct'),
];
const G4: Pa[] = [
  P('prophecy', 'Promises of a Saviour', 'Isaiah 7, 9, 53; Micah 5', 'Hundreds of years before Jesus was born, God gave His prophets messages about the coming Saviour, called the Messiah. Isaiah wrote that a virgin would have a son, and His name would be Immanuel, which means God with us. Micah wrote that the ruler of Israel would be born in the little town of Bethlehem. Isaiah also wrote that the Messiah would be called Wonderful, Counsellor, the mighty God, the Prince of Peace. Most surprising of all, Isaiah said the Messiah would suffer. He would be wounded for our sins, and like a lamb He would not fight back. Every one of these prophecies came true in Jesus. Fulfilled prophecy is one reason we can trust that the Bible is God\'s Word.', [
    ['What does "Immanuel" mean?', 'God with us', ['Great king', 'Prince of Egypt', 'Son of David']],
    ['Which prophet said the Messiah would be born in Bethlehem?', 'Micah', ['Jonah', 'Daniel', 'Elijah']],
    ['What is a prophecy?', 'A message from God, often about the future', ['A kind of song', 'A law for kings', 'A family list']],
    ['Why does fulfilled prophecy matter?', 'It shows the Bible is God\'s true Word', ['It makes the Bible longer', 'It proves prophets were rich', 'It is just a coincidence']],
  ]),
  P('temptation', 'Jesus Is Tempted', 'Matthew 4:1-11', 'After Jesus was baptized, the Spirit led Him into the wilderness. For forty days He ate nothing, and He was very hungry. Then Satan came to tempt Him. "If you are the Son of God, command these stones to become bread." Jesus answered, "It is written, man shall not live by bread alone, but by every word of God." Satan took Him to the top of the temple and said, "Throw yourself down, for the angels will catch you." Jesus answered, "It is written again, thou shalt not tempt the Lord thy God." Finally Satan showed Him all the kingdoms of the world and said, "All this I will give you if you will worship me." Jesus said, "Get thee hence, Satan! Worship God only." Then the devil left, and angels came and cared for Jesus.', [
    ['How long was Jesus in the wilderness?', 'Forty days', ['Three days', 'Seven days', 'One year']],
    ['How did Jesus answer every temptation?', 'By quoting Scripture', ['By running away', 'By arguing angrily', 'By staying silent']],
    ['What does "tempt" mean?', 'To try to get someone to sin', ['To help someone', 'To feed someone', 'To teach someone']],
    ['What can we learn from how Jesus fought temptation?', 'Know God\'s Word and use it', ['Temptation is never real', 'Only adults are tempted', 'Give in a little']],
  ]),
  P('sermon', 'The Sermon on the Mount', 'Matthew 5-7', 'Large crowds followed Jesus, so He went up on a mountain and taught them. He began with the Beatitudes, saying that people who are humble, merciful, pure in heart, and peacemakers are truly blessed. He said His followers are the salt of the earth and the light of the world. Jesus taught that God cares about our hearts, not just our actions: being angry with someone in our heart is wrong, not only hurting them. He said to love our enemies and pray for those who mistreat us. He taught the disciples how to pray with the Lord\'s Prayer. He told them not to worry about food or clothes, because God feeds the birds and dresses the flowers. At the end, He said the wise man builds his house on the rock by hearing His words and doing them.', [
    ['Where did Jesus teach this sermon?', 'On a mountain', ['In a boat', 'In the temple', 'In a house']],
    ['What did Jesus say about enemies?', 'Love them and pray for them', ['Fight them', 'Ignore them', 'Run from them']],
    ['Why shouldn\'t we worry, according to Jesus?', 'God cares for us even more than birds and flowers', ['Worry is fun', 'Nothing bad ever happens', 'Food grows everywhere']],
    ['Who is the wise builder?', 'The one who hears Jesus\' words and does them', ['The one with the biggest house', 'The one who builds fastest', 'The one who builds on sand']],
    ['What does it mean to be "salt and light"?', 'To make a good difference for God in the world', ['To cook well', 'To stay hidden', 'To wake up early']],
  ]),
  P('parables', 'Stories with a Meaning', 'Matthew 13; Luke 10', 'Jesus often taught with parables, earthly stories with a heavenly meaning. In the parable of the sower, a farmer scattered seed. Some fell on the path and birds ate it. Some fell on rocky ground and sprang up but withered. Some fell among thorns and was choked. But some fell on good soil and produced a huge harvest. Jesus explained that the seed is God\'s Word and the soils are different kinds of hearts. In another parable, a man was beaten by robbers. A priest and a Levite passed by, but a Samaritan, someone the Jews looked down on, stopped and cared for him. Jesus asked, "Which one was a neighbor?" The answer: the one who showed mercy. Jesus said, "Go and do likewise."', [
    ['What is a parable?', 'An earthly story with a heavenly meaning', ['A true news report', 'A kind of prayer', 'A song from the temple']],
    ['In the parable of the sower, what does the seed stand for?', 'God\'s Word', ['Money', 'Birds', 'Rain']],
    ['What do the different soils stand for?', 'Different kinds of hearts', ['Different countries', 'Different seasons', 'Different farmers']],
    ['Who was the true neighbor to the hurt man?', 'The Samaritan', ['The priest', 'The Levite', 'The robbers']],
    ['What does "Go and do likewise" ask us to do?', 'Show mercy to anyone in need', ['Become a farmer', 'Travel to Jericho', 'Avoid strangers']],
  ]),
  P('miracles', 'Signs That Jesus Is God', 'John 2, 6; Mark 4', 'Jesus did many miracles, which John calls signs, because they point to who Jesus is. At a wedding in Cana, Jesus turned water into wine. This was His first miracle. On a hillside, He fed more than five thousand people with five loaves and two fish, and twelve baskets of leftovers were gathered. Then He said, "I am the bread of life." When a storm nearly sank the disciples\' boat, Jesus stood up and said, "Peace, be still," and the wind and waves obeyed Him. The disciples asked, "What manner of man is this, that even the wind and the sea obey him?" John wrote that these signs were recorded so that we would believe that Jesus is the Christ, the Son of God.', [
    ['What was Jesus\' first miracle?', 'Turning water into wine', ['Walking on water', 'Healing a blind man', 'Raising Lazarus']],
    ['Why does John call the miracles "signs"?', 'They point to who Jesus is', ['They were painted on walls', 'They were for traffic', 'They were small']],
    ['How many baskets of leftovers were there?', 'Twelve', ['Five', 'Two', 'None']],
    ['Why were these miracles written down?', 'So we would believe Jesus is the Son of God', ['To entertain people', 'To make a long book', 'To teach cooking']],
  ]),
  P('peter', 'Peter Walks on Water', 'Matthew 14:22-33', 'After feeding the five thousand, Jesus sent the disciples ahead in a boat while He went up a mountain to pray. During the night, a strong wind tossed the boat. Very early in the morning, Jesus came to them, walking on the sea. The disciples were terrified and cried out, "It is a spirit!" Jesus said, "Be of good cheer; it is I; be not afraid." Peter said, "Lord, if it is you, tell me to come to you on the water." Jesus said, "Come." Peter stepped out and walked on the water toward Jesus. But when he saw the wind, he was afraid and began to sink. "Lord, save me!" he cried. Jesus reached out and caught him. "O thou of little faith, wherefore didst thou doubt?" When they got in the boat, the wind stopped, and the disciples worshiped Him.', [
    ['What did Jesus do before walking to the disciples?', 'He prayed on a mountain', ['He slept', 'He fished', 'He ate dinner']],
    ['Why did Peter begin to sink?', 'He looked at the wind and was afraid', ['He was too heavy', 'His sandals slipped', 'Jesus let go']],
    ['What did Jesus do when Peter cried out?', 'He caught him right away', ['He waited', 'He laughed', 'He walked away']],
    ['What does this story teach?', 'Keep your eyes on Jesus, and He will help you', ['Never get out of the boat', 'Storms are always bad', 'Only Peter could walk on water']],
  ]),
  P('triumphal', 'The King Rides In', 'Matthew 21; Zechariah 9:9', 'As the Passover feast drew near, Jesus sent two disciples to bring Him a young donkey. Long before, the prophet Zechariah had written, "Behold, thy King cometh unto thee, lowly, and riding upon an ass." Jesus rode the donkey into Jerusalem. Huge crowds spread their coats and palm branches on the road. They shouted, "Hosanna to the Son of David! Blessed is he that cometh in the name of the Lord!" Hosanna means save now. Many people expected Jesus to fight the Romans and become an earthly king. But Jesus came humbly, on a donkey, not a war horse. He had come to save people from something worse than Rome: their sin. In less than a week, some of the same crowd would shout, "Crucify him!"', [
    ['What did Jesus ride into Jerusalem?', 'A young donkey', ['A war horse', 'A camel', 'A chariot']],
    ['What does "Hosanna" mean?', 'Save now', ['Goodbye', 'We are tired', 'Long live Rome']],
    ['What kind of king did many people expect?', 'One who would fight the Romans', ['A humble servant', 'A king of Egypt', 'No king at all']],
    ['Riding a donkey showed that Jesus came...', 'humbly, to save people from sin', ['to start a war', 'because He was tired', 'to sell the donkey']],
  ]),
  P('cross', 'The Cross', 'Matthew 26-27; John 19', 'After the Last Supper, Jesus prayed in the garden of Gethsemane, "Not my will, but thine, be done." Judas came with soldiers and betrayed Him with a kiss. Jesus was put on trial, though He had done nothing wrong. Peter, afraid, denied knowing Him three times. Pilate, the Roman governor, found no fault in Jesus, but the crowd shouted, "Crucify him!" Soldiers beat Jesus, put a crown of thorns on His head, and nailed Him to a cross between two thieves. Even then Jesus prayed, "Father, forgive them; for they know not what they do." Darkness covered the land. Jesus cried, "It is finished," and gave up His life. He took the punishment for our sin so that we could be forgiven.', [
    ['What did Jesus pray in Gethsemane?', 'Not my will, but thine, be done', ['Save me now', 'I will not go', 'Bring an army']],
    ['How did Judas betray Jesus?', 'With a kiss', ['With a letter', 'With a sword', 'With a song']],
    ['What did Pilate think of Jesus?', 'He found no fault in Him', ['He thought Jesus was a thief', 'He wanted to be His disciple', 'He never met Him']],
    ['What did "It is finished" mean?', 'The payment for sin was complete', ['Jesus was tired of talking', 'The day was over', 'The meal was done']],
    ['Why did Jesus die on the cross?', 'To take the punishment for our sin', ['Because He was weak', 'He made a mistake', 'Rome wanted a new king']],
  ]),
  P('resurrection', 'He Is Risen!', 'Matthew 28; Luke 24; 1 Corinthians 15', 'Jesus\' body was laid in a tomb, and a huge stone was rolled in front of it. Roman soldiers guarded it. Early on Sunday morning, women came with spices. There was an earthquake, an angel rolled away the stone, and the guards fell down like dead men. The angel said, "He is not here: for he is risen, as he said." That day, Jesus appeared to Mary Magdalene, then to two disciples on the road to Emmaus, and then to the disciples behind locked doors. Thomas doubted until he saw the nail prints. Later, Jesus was seen by more than five hundred people at once. The resurrection proves that Jesus is God\'s Son, that His sacrifice was accepted, and that death has been defeated.', [
    ['What happened to the stone?', 'An angel rolled it away', ['The women moved it', 'The soldiers broke it', 'It was never there']],
    ['Which disciple doubted until he saw Jesus\' hands?', 'Thomas', ['Peter', 'John', 'Andrew']],
    ['About how many people saw Jesus at once?', 'More than five hundred', ['Two', 'Twelve', 'Fifty']],
    ['Why is the resurrection so important?', 'It proves Jesus is God\'s Son and defeated death', ['It was a nice surprise', 'It made the guards famous', 'It started the Passover']],
  ]),
];
const G4_FACTS: Q[] = [
  ['Which four books tell about Jesus\' life?', 'Matthew, Mark, Luke, John', ['Genesis, Exodus, Leviticus, Numbers', 'Acts, Romans, James, Jude', 'Psalms, Proverbs, Job, Ruth']],
  ['What does "gospel" mean?', 'Good news', ['Long story', 'Holy law', 'Old song']],
  ['Where did Jesus grow up?', 'Nazareth', ['Rome', 'Egypt', 'Babylon']], ['Who baptized Jesus?', 'John the Baptist', ['Peter', 'Paul', 'Moses']],
  ['Which disciple betrayed Jesus?', 'Judas Iscariot', ['Thomas', 'Peter', 'John']], ['Which disciple denied Jesus three times?', 'Peter', ['Judas', 'James', 'Matthew']],
  ['What was Matthew\'s job before following Jesus?', 'Tax collector', ['Fisherman', 'Carpenter', 'Shepherd']], ['What was Peter\'s job?', 'Fisherman', ['Tax collector', 'Soldier', 'Doctor']],
  ['Where was Jesus crucified?', 'Golgotha, near Jerusalem', ['Bethlehem', 'Mount Sinai', 'Nazareth']], ['What does "Christ" mean?', 'Anointed one (Messiah)', ['Carpenter', 'Teacher', 'Last name']],
  ['Which Gospel writer was a doctor?', 'Luke', ['Mark', 'John', 'Matthew']], ['On what day did Jesus rise?', 'The first day of the week, Sunday', ['Saturday', 'Friday', 'Monday']],
];
const IAM: [string, string][] = [['the bread of life', 'John 6:35'], ['the light of the world', 'John 8:12'], ['the door', 'John 10:9'], ['the good shepherd', 'John 10:11'], ['the resurrection, and the life', 'John 11:25'], ['the way, the truth, and the life', 'John 14:6'], ['the true vine', 'John 15:1']];
const iAm = (): Item => { const [a, r] = IAM[Math.floor(Math.random() * IAM.length)]; return mc(`Jesus said, "I am ___." Which "I am" saying is found in ${r.replace(':', ', verse ')}?`, a, pick(IAM.filter(x => x[0] !== a).map(x => x[0]), 3), { read: r }); };
const g4v = (...refs: string[]) => () => verseSet(G4_VERSES.filter(v => refs.includes(v.ref)), G4_VERSES, 4);

export const G4_BIBLE: Unit[] = [
  { id: 'g4b-1', title: 'The Promised One', levels: [
    L('b4a', 'The Word', g4v('John 1:1', 'John 1:14')), L('b4b', 'Prophecies', pas(G4, 'prophecy')),
    L('b4c', 'Isaiah 53', g4v('Isaiah 53:5', 'Isaiah 53:6')), L('b4d', 'Temptation', pas(G4, 'temptation')),
    L('b4e', 'The Gospels', () => shuffle([...facts(G4_FACTS.slice(0, 6), 5), bookTestament(), bookNext(NT, 8), bookDivision()])),
  ] },
  { id: 'g4b-2', title: 'Jesus the Teacher', levels: [
    L('b4f', 'The Beatitudes', g4v('Matthew 5:3-4', 'Matthew 5:5-6', 'Matthew 5:7-9')), L('b4g', 'Sermon on the Mount', pas(G4, 'sermon')),
    L('b4h', 'The Lord\'s Prayer', g4v('Matthew 6:9-10', 'Matthew 6:11-13')), L('b4i', 'Parables', pas(G4, 'parables')),
    L('b4j', 'Greatest commandment', g4v('Matthew 22:37-39', 'Proverbs 3:6')),
  ] },
  { id: 'g4b-3', title: 'Jesus the Son of God', levels: [
    L('b4k', 'Signs', pas(G4, 'miracles')), L('b4l', 'Peter on the water', pas(G4, 'peter')),
    L('b4m', 'I am', () => Array.from({ length: 8 }, iAm)),
    L('b4n', 'Psalm 1', g4v('Psalm 1:1-2', 'John 11:25')),
  ] },
  { id: 'g4b-4', title: 'The Cross and the Empty Tomb', levels: [
    L('b4o', 'The King rides in', pas(G4, 'triumphal')), L('b4p', 'The cross', pas(G4, 'cross')),
    L('b4q', 'He is risen', pas(G4, 'resurrection')), L('b4r', 'The Great Commission', g4v('Matthew 28:19-20', 'Isaiah 53:5')),
    L('b4s', 'Life of Christ facts', () => facts(G4_FACTS, 10)),
    L('b4t', 'All the books', () => shuffle([...Array.from({ length: 3 }, () => bookNext(OT)), ...Array.from({ length: 3 }, () => bookNext(NT)), bookBefore(NT), bookDivision(), bookDivision()])),
    L('b4u', '4th grade review', () => shuffle([...pick(G4_VERSES, 3).map(v => verseFinish(v, G4_VERSES)), ...pick(G4_VERSES, 2).map(v => verseFill(v, G4_VERSES, true)), iAm(), ...facts(G4_FACTS, 3)]).concat(passageBlock(pick(G4, 1)[0]))),
  ] },
];

/* ======================= 5th grade: the church and Bible doctrine ======================= */
const G5_VERSES: MV[] = [
  mv('Romans 3:23', 'For all have sinned, and come short of the glory of God.', 'glory'),
  mv('Romans 5:8', 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.', 'commendeth'),
  mv('Romans 10:9', 'That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.', 'confess'),
  mv('Ephesians 2:8-9', 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.', 'grace'),
  mv('Romans 12:1', 'I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.', 'sacrifice'),
  mv('Romans 12:2', 'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.', 'transformed'),
  mv('Galatians 5:22-23', 'But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance: against such there is no law.', 'longsuffering'),
  mv('Ephesians 6:11', 'Put on the whole armour of God, that ye may be able to stand against the wiles of the devil.', 'armour'),
  mv('2 Timothy 3:16', 'All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness.', 'inspiration'),
  mv('Hebrews 11:1', 'Now faith is the substance of things hoped for, the evidence of things not seen.', 'substance'),
  mv('Hebrews 11:6', 'But without faith it is impossible to please him: for he that cometh to God must believe that he is, and that he is a rewarder of them that diligently seek him.', 'impossible'),
  mv('Philippians 4:6', 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.', 'supplication'),
  mv('Philippians 4:8', 'Whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; think on these things.', 'lovely'),
  mv('Romans 8:28', 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.', 'together'),
  mv('1 Peter 3:15', 'But sanctify the Lord God in your hearts: and be ready always to give an answer to every man that asketh you a reason of the hope that is in you with meekness and fear.', 'answer'),
  mv('1 Corinthians 13:4', 'Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.', 'kind'),
];
const G5: Pa[] = [
  P('pentecost', 'The Day of Pentecost', 'Acts 1-2', 'Before Jesus went back to heaven, He told His disciples to wait in Jerusalem for the Holy Spirit. "Ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth." Ten days later, on the feast of Pentecost, the believers were together when a sound like a rushing mighty wind filled the house. Something like tongues of fire rested on each of them, and they were filled with the Holy Spirit. They began to speak in other languages. Jews from many nations heard the gospel in their own language. Peter, who had once denied Jesus, boldly preached that Jesus had risen and was Lord and Christ. About three thousand people believed and were baptized that day, and the church was born.', [
    ['Acts 1:8 gives an outline of the whole book of Acts. Where would the witnesses go?', 'Jerusalem, Judaea, Samaria, and the uttermost part of the earth', ['Only Jerusalem', 'Egypt and Babylon', 'Rome and nowhere else']],
    ['What happened when the Spirit came?', 'They spoke in languages they had not learned', ['They fell asleep', 'The house fell down', 'They left the city']],
    ['How was Peter different from the night Jesus was arrested?', 'He went from denying Jesus to boldly preaching', ['He was still afraid', 'He had become a Roman', 'He stopped believing']],
    ['About how many people believed that day?', 'Three thousand', ['Twelve', 'Three hundred', 'One million']],
    ['Why is Pentecost called the birthday of the church?', 'The Spirit came and the first great group of believers began', ['It is a party day', 'The temple was built', 'Jesus was born']],
  ]),
  P('stephen', 'Stephen, the First Martyr', 'Acts 6-8', 'As the church grew, the apostles chose seven men full of the Holy Spirit and wisdom to care for widows who needed food. One of them was Stephen, who also did great wonders among the people. Some men who opposed the gospel could not win arguments against him, so they brought false witnesses against him before the council. Stephen gave a long speech reviewing Israel\'s history, showing how the people had often rejected the messengers God sent, and now had rejected Jesus. The council became furious. Stephen looked up and said, "I see the heavens opened, and the Son of man standing on the right hand of God." They dragged him out and stoned him. As he died, Stephen prayed, "Lord, lay not this sin to their charge." A young man named Saul stood watching and approved. After this, believers scattered, and wherever they went, they preached the word.', [
    ['What job were the seven men chosen for at first?', 'Caring for widows who needed food', ['Building the temple', 'Writing the Gospels', 'Leading the army']],
    ['What is a martyr?', 'Someone who dies for their faith', ['A kind of judge', 'A temple worker', 'A fisherman']],
    ['Stephen\'s last prayer is most like the words of whom?', 'Jesus on the cross', ['Pharaoh', 'Goliath', 'King Saul']],
    ['What good came from the persecution?', 'Believers scattered and spread the gospel', ['The church stopped', 'Everyone went home', 'Nothing good came of it']],
    ['Who watched Stephen die and later became a great missionary?', 'Saul (Paul)', ['Peter', 'Philip', 'Barnabas']],
  ]),
  P('journeys', 'Paul\'s Missionary Journeys', 'Acts 13-28', 'After he met Jesus, Paul became the church\'s greatest missionary. The church in Antioch sent Paul and Barnabas on the first missionary journey to the island of Cyprus and the region of Galatia. On his second journey, Paul took Silas and later Timothy. A vision of a man saying, "Come over into Macedonia, and help us," led him to Europe, where Lydia believed in Philippi and a jailer was saved after an earthquake. In Athens, Paul preached about the "unknown god" the Greeks worshiped, telling them about the true Creator. On his third journey, Paul taught for over two years in Ephesus. Finally, he was arrested in Jerusalem, appealed to Caesar, and was taken to Rome, where he kept preaching even under house arrest. Along the way he wrote letters to the churches, many of which are now books of the Bible.', [
    ['Which church sent Paul out on his first journey?', 'Antioch', ['Jerusalem', 'Rome', 'Athens']],
    ['What led Paul to take the gospel into Europe?', 'A vision of a man from Macedonia', ['A shipwreck', 'A letter from Caesar', 'A map']],
    ['How did Paul connect with the people of Athens?', 'He used their altar to an "unknown god"', ['He spoke only Hebrew', 'He gave them gold', 'He ignored their beliefs']],
    ['How did Paul end up in Rome?', 'He was arrested and appealed to Caesar', ['He was on vacation', 'He was elected leader', 'He got lost at sea']],
    ['How do Paul\'s journeys still help Christians today?', 'His letters to churches are books of the Bible', ['He built roads we use', 'He invented ships', 'He wrote the Psalms']],
  ]),
  P('council', 'The Jerusalem Council', 'Acts 15; Galatians 2', 'As many Gentiles (people who were not Jewish) came to believe in Jesus, a big question arose. Some teachers said, "Unless you are circumcised and keep the law of Moses, you cannot be saved." Paul and Barnabas strongly disagreed. So the church leaders met in Jerusalem to decide. Peter stood up and reminded them that God had given the Holy Spirit to Gentiles who believed, just as He had to the Jews. "We believe that through the grace of the Lord Jesus Christ we shall be saved, even as they." James, the leader of the Jerusalem church, agreed, quoting the prophets. The council wrote a letter to the Gentile believers saying that they did not have to keep the law of Moses to be saved, though they should avoid certain practices that would offend Jewish believers. The churches rejoiced at the letter.', [
    ['What was the big question at the council?', 'Did Gentiles have to keep the law of Moses to be saved?', ['Who would be king?', 'Where to build a temple?', 'What language to speak?']],
    ['What is a Gentile?', 'A person who is not Jewish', ['A priest', 'A Roman soldier', 'A fisherman']],
    ['According to Peter, how is everyone saved?', 'Through the grace of the Lord Jesus', ['By keeping every law', 'By being born Jewish', 'By giving money']],
    ['How did the church settle the disagreement?', 'Leaders met, looked at Scripture, and agreed together', ['They took a vote by lottery', 'Paul left the church', 'They never decided']],
  ]),
  P('romansroad', 'The Romans Road', 'Romans 3, 5, 6, 10', 'Paul\'s letter to the Romans explains the gospel more fully than any other book. Many Christians use a few verses from it, called the Romans Road, to explain how to be saved. First, Romans 3:23 says that all have sinned and come short of the glory of God. Every person has broken God\'s law. Second, Romans 6:23 says the wages of sin is death, but the gift of God is eternal life through Jesus Christ. Sin earns a punishment, but God offers a free gift. Third, Romans 5:8 says God showed His love in that while we were still sinners, Christ died for us. Jesus took our punishment. Fourth, Romans 10:9 says that if we confess Jesus as Lord and believe God raised Him from the dead, we will be saved. Salvation is received by faith, not earned by good works.', [
    ['What does Romans 3:23 teach?', 'Everyone has sinned', ['Some people are perfect', 'Sin is not real', 'Only adults sin']],
    ['In Romans 6:23, what is the difference between wages and a gift?', 'Wages are earned; a gift is freely given', ['There is no difference', 'Gifts cost more', 'Wages are free']],
    ['When did Christ die for us, according to Romans 5:8?', 'While we were still sinners', ['After we became good', 'Only after we prayed', 'When we were baptized']],
    ['How is salvation received?', 'By faith in Jesus, not by good works', ['By being nice', 'By going to church enough', 'By reading the whole Bible']],
  ]),
  P('armor', 'The Armour of God', 'Ephesians 6:10-18', 'Paul wrote to the Ephesians from prison, where he probably saw Roman soldiers every day. He told believers to be strong in the Lord and put on the whole armour of God, because our real battle is not against people but against spiritual evil. He described each piece. The belt of truth holds everything together. The breastplate of righteousness protects the heart. Feet are ready with the gospel of peace. The shield of faith stops the fiery darts of the wicked one. The helmet of salvation guards the mind. The only weapon is the sword of the Spirit, which is the word of God. Finally, Paul said to pray always. A Christian is not strong on his own; he stands firm by trusting God and using what God provides.', [
    ['Where was Paul when he wrote Ephesians?', 'In prison', ['On a ship', 'In the temple', 'At home in Tarsus']],
    ['Who is our real battle against?', 'Spiritual evil, not people', ['Our neighbors', 'The Romans', 'Wild animals']],
    ['What is the sword of the Spirit?', 'The word of God', ['A real sword', 'Prayer', 'Good works']],
    ['What does the shield of faith stop?', 'The fiery darts of the wicked one', ['Rain', 'Arrows from enemies at school', 'Hunger']],
    ['Why did Paul probably use armour as his picture?', 'He saw Roman soldiers while in prison', ['He used to be a soldier', 'He sold armour', 'He liked knights']],
  ]),
  P('scripture', 'How We Got the Bible', '2 Timothy 3; 2 Peter 1', 'The Bible is not one book but a library of sixty-six books, written by about forty men over roughly fifteen hundred years. The writers included kings, shepherds, fishermen, a doctor, and a tax collector. They wrote in Hebrew, Aramaic, and Greek, on three continents. Yet the Bible tells one connected story: God creating, people sinning, and God sending a Saviour. How can that be? Second Peter says holy men of God spoke as they were moved by the Holy Ghost. Second Timothy says all scripture is given by inspiration of God, which literally means God-breathed. God guided each writer so that what he wrote was exactly what God wanted, while still using the writer\'s own words and personality. Scribes copied the Scriptures with great care for centuries. Discoveries like the Dead Sea Scrolls show how faithfully the text was preserved.', [
    ['About how many men wrote the Bible?', 'About forty', ['One', 'Twelve', 'Five hundred']],
    ['What does "inspiration of God" literally mean?', 'God-breathed', ['God-painted', 'Invented by men', 'Written in heaven on gold']],
    ['In which three languages was the Bible written?', 'Hebrew, Aramaic, and Greek', ['English, Spanish, and French', 'Latin, Egyptian, and Chinese', 'Only Hebrew']],
    ['What do the Dead Sea Scrolls help show?', 'The Bible was copied faithfully', ['The Bible was changed a lot', 'There were secret books', 'Scribes were careless']],
    ['Why is the unity of the Bible amazing?', 'Many writers over many years tell one connected story', ['It is all the same length', 'All writers were kings', 'It was written in one week']],
  ]),
  P('hebrews11', 'Heroes of Faith', 'Hebrews 11', 'The eleventh chapter of Hebrews is sometimes called the Hall of Faith. It begins, "Now faith is the substance of things hoped for, the evidence of things not seen." Faith is confident trust in God and His promises, even before we see them come true. The chapter then lists people who lived by faith. By faith Noah built an ark before any rain fell. By faith Abraham left home not knowing where he was going. By faith Moses chose to suffer with God\'s people rather than enjoy the riches of Egypt. By faith the walls of Jericho fell. Some heroes of faith saw great victories; others suffered and even died without receiving everything promised in their lifetime. The chapter says the world was not worthy of them. It reminds us that without faith it is impossible to please God.', [
    ['What is faith, according to this chapter?', 'Confident trust in God\'s promises before we see them', ['A feeling that comes and goes', 'Believing whatever we want', 'Seeing everything first']],
    ['What did Moses choose by faith?', 'To suffer with God\'s people instead of enjoying Egypt\'s riches', ['To become Pharaoh', 'To stay in the palace', 'To build pyramids']],
    ['Did every hero of faith see a victory in their lifetime?', 'No, some suffered and died still trusting God', ['Yes, all became rich', 'Yes, all became kings', 'No one in the chapter had faith']],
    ['Why is this chapter called the Hall of Faith?', 'It lists people honored for their faith', ['It describes a building', 'It is a hallway in the temple', 'It lists kings only']],
  ]),
  P('revelation', 'The Promise of Heaven', 'John 14; Revelation 21-22', 'Before He died, Jesus told His disciples, "In my Father\'s house are many mansions. I go to prepare a place for you. And I will come again, and receive you unto myself." The apostle John, an old man exiled on the island of Patmos, was given a vision of the future, which he wrote in the book of Revelation. He saw a new heaven and a new earth, and the holy city, New Jerusalem, coming down from God. A loud voice said that God Himself will live with His people. He will wipe away every tear, and there will be no more death, sorrow, crying, or pain. The city has no need of the sun, because the glory of God lights it, and the Lamb is its light. The Bible begins in a garden with the tree of life and ends in a city with the tree of life. The book closes with Jesus\' promise, "Surely I come quickly."', [
    ['Where was John when he wrote Revelation?', 'Exiled on the island of Patmos', ['In Jerusalem', 'In Rome\'s palace', 'In Egypt']],
    ['What will not be in the new heaven and earth?', 'Death, sorrow, crying, or pain', ['People', 'Light', 'Joy']],
    ['What lights the holy city?', 'The glory of God and the Lamb', ['The sun', 'Candles', 'Stars']],
    ['How does the end of the Bible connect to the beginning?', 'Both have the tree of life', ['Both have a flood', 'Both have a giant', 'They do not connect']],
    ['What is Jesus\' promise at the end of the Bible?', 'Surely I come quickly', ['Goodbye forever', 'Wait in Egypt', 'Build a tower']],
  ]),
];
const DOCTRINE: Q[] = [
  ['What is the Trinity?', 'One God in three persons: Father, Son, and Holy Spirit', ['Three different gods', 'God, angels, and people', 'Father, Mother, and Son']],
  ['God is omnipresent. That means God is...', 'everywhere at once', ['all-powerful', 'all-knowing', 'never changing']],
  ['God is omniscient. That means God...', 'knows everything', ['is everywhere', 'never sleeps', 'made everything']],
  ['God is omnipotent. That means God is...', 'all-powerful', ['all-knowing', 'everywhere', 'invisible']],
  ['God is immutable. That means God...', 'never changes', ['never speaks', 'never rests', 'is far away']],
  ['What is grace?', 'God\'s undeserved favor', ['A reward for being good', 'A prayer before meals', 'A kind of law']],
  ['What is repentance?', 'Turning from sin to God', ['Feeling a little sorry', 'Saying a prayer twice', 'Going to church']],
  ['What is justification?', 'God declaring a sinner righteous through faith in Christ', ['Becoming perfect by trying hard', 'Being baptized', 'Joining a church']],
  ['What is the gospel?', 'The good news that Jesus died for our sins and rose again', ['A list of rules', 'The history of Israel', 'Any Christian song']],
  ['What is sanctification?', 'Growing to be more like Christ', ['Being saved the first time', 'Going to heaven', 'Reading quickly']],
  ['What two ordinances did Jesus give the church?', 'Baptism and the Lord\'s Supper', ['Fasting and feasting', 'Singing and giving', 'Preaching and praying']],
  ['What does it mean that Jesus is fully God and fully man?', 'He is truly God and truly human at the same time', ['He was half God and half man', 'He only seemed human', 'He became God later']],
  ['Who is the Holy Spirit?', 'God, the third person of the Trinity', ['An angel', 'A feeling', 'A kind of power only']],
  ['What is the church?', 'All people who belong to Christ, meeting in local groups', ['A building only', 'A country', 'A school']],
];
const STUDY: Q[] = [
  ['What is the best way to understand a verse?', 'Read it in context, with the verses around it', ['Read only that verse', 'Guess what it means', 'Skip hard words']],
  ['What is a cross-reference?', 'Another verse that teaches about the same thing', ['A verse shaped like a cross', 'A Bible map', 'An angry verse']],
  ['A concordance helps you...', 'find every verse that uses a certain word', ['learn Greek', 'draw maps', 'count chapters']],
  ['Psalms is mostly what kind of writing?', 'Poetry and songs', ['History', 'Letters', 'Law']],
  ['Romans is what kind of book?', 'A letter (epistle)', ['A gospel', 'A book of poetry', 'Prophecy']],
  ['Acts is mostly what kind of writing?', 'History', ['Poetry', 'Law', 'Proverbs']],
  ['What is an epistle?', 'A letter', ['A song', 'A prophecy', 'A law']],
  ['Who wrote the most books of the New Testament?', 'Paul', ['Peter', 'John', 'Luke']],
  ['Which book has the most chapters?', 'Psalms', ['Genesis', 'Isaiah', 'Matthew']],
  ['What should you do after reading a Bible passage?', 'Ask what it teaches and how to obey it', ['Forget it', 'Read it backward', 'Only count words']],
];
const FRUIT = ['love', 'joy', 'peace', 'longsuffering', 'gentleness', 'goodness', 'faith', 'meekness', 'temperance'];
const fruitItem = (): Item => one2([
  () => { const i = Math.floor(Math.random() * 8); return mc(`In the fruit of the Spirit, what comes after "${FRUIT[i]}"?`, FRUIT[i + 1], pick(FRUIT.filter((_, j) => j !== i + 1), 3)); },
  () => mc('Which of these is NOT part of the fruit of the Spirit?', pick(['pride', 'anger', 'envy', 'greed'], 1)[0], pick(FRUIT, 3)),
  () => mc('"Longsuffering" means...', 'patience', ['strength', 'sadness', 'speed']),
  () => mc('"Temperance" means...', 'self-control', ['good weather', 'anger', 'happiness']),
]);
function one2<T>(fs: (() => T)[]): T { return fs[Math.floor(Math.random() * fs.length)](); }
const ARMOR: [string, string][] = [['belt', 'truth'], ['breastplate', 'righteousness'], ['shoes', 'the gospel of peace'], ['shield', 'faith'], ['helmet', 'salvation'], ['sword', 'the Spirit, the word of God']];
const armorItem = (): Item => { const [p, m] = ARMOR[Math.floor(Math.random() * ARMOR.length)]; return mc(`In the armour of God, the ${p} stands for...`, m, pick(ARMOR.filter(a => a[1] !== m).map(a => a[1]), 3)); };
const g5v = (...refs: string[]) => () => verseSet(G5_VERSES.filter(v => refs.includes(v.ref)), G5_VERSES, 5);

export const G5_BIBLE: Unit[] = [
  { id: 'g5b-1', title: 'The Church Begins', levels: [
    L('b5a', 'Pentecost', pas(G5, 'pentecost')), L('b5b', 'Stephen', pas(G5, 'stephen')),
    L('b5c', 'Ready to answer', g5v('1 Peter 3:15', 'Hebrews 11:1')), L('b5d', 'Paul\'s journeys', pas(G5, 'journeys')),
    L('b5e', 'The Jerusalem Council', pas(G5, 'council')),
    L('b5f', 'Paul\'s letters', () => shuffle([...Array.from({ length: 4 }, () => bookNext(NT.slice(5, 18))), bookBefore(NT.slice(5, 18)), bookDivision(), bookDivision(), ...facts(STUDY.slice(6, 8), 2)])),
  ] },
  { id: 'g5b-2', title: 'The Gospel Explained', levels: [
    L('b5g', 'The Romans Road', pas(G5, 'romansroad')), L('b5h', 'Romans Road verses', g5v('Romans 3:23', 'Romans 5:8', 'Romans 10:9')),
    L('b5i', 'Saved by grace', g5v('Ephesians 2:8-9', 'Romans 8:28')), L('b5j', 'Words of the faith', () => facts(DOCTRINE.slice(5, 14), 8)),
    L('b5k', 'Living sacrifice', g5v('Romans 12:1', 'Romans 12:2')),
  ] },
  { id: 'g5b-3', title: 'Growing in Christ', levels: [
    L('b5l', 'The armour of God', () => [...passageBlock(G5.find(p => p.id === 'armor')!), armorItem(), armorItem()]),
    L('b5m', 'Fruit of the Spirit', () => [...verseSet(G5_VERSES.filter(v => v.ref === 'Galatians 5:22-23'), G5_VERSES, 5), ...Array.from({ length: 5 }, fruitItem)]),
    L('b5n', 'Think on these things', g5v('Philippians 4:6', 'Philippians 4:8', '1 Corinthians 13:4')),
    L('b5o', 'Who is God?', () => facts(DOCTRINE.slice(0, 5).concat(DOCTRINE.slice(11)), 8)),
    L('b5p', 'Heroes of faith', pas(G5, 'hebrews11')), L('b5q', 'Without faith', g5v('Hebrews 11:6', 'Ephesians 6:11')),
  ] },
  { id: 'g5b-4', title: 'God\'s Word and Our Hope', levels: [
    L('b5r', 'How we got the Bible', pas(G5, 'scripture')), L('b5s', 'God-breathed', g5v('2 Timothy 3:16', '1 Peter 3:15')),
    L('b5t', 'Studying the Bible', () => facts(STUDY, 8)),
    L('b5u', 'The promise of heaven', pas(G5, 'revelation')),
    L('b5v', 'All 66 books', () => shuffle([...Array.from({ length: 3 }, () => bookNext(OT)), ...Array.from({ length: 3 }, () => bookNext(NT)), bookBefore(OT), bookBefore(NT), bookDivision(), bookDivision()])),
    L('b5w', '5th grade review', () => shuffle([...pick(G5_VERSES, 3).map(v => verseFinish(v, G5_VERSES)), ...pick(G5_VERSES, 2).map(v => verseFill(v, G5_VERSES, true)), ...facts(DOCTRINE, 3), fruitItem(), armorItem()]).concat(passageBlock(pick(G5, 1)[0]))),
  ] },
];

/* ---------- 3rd to 5th grade as 36-week years ---------- */
import { G3_MORE, G3_MORE_VERSES } from './bible3More';
import { Week } from './year';
export function passageWeek(p: Pa, verses: MV[], pool: MV[], extra: () => Item[] = () => [], books = false): Week {
  return {
    title: p.title,
    tags: ['memory verse', ...(books ? ['books of the bible'] : [])],
    days: [p.title, `Verse: ${verses.map(v => v.ref).join(', ')}`, 'Go further'],
    make: d => {
      const block = passageBlock(p);
      if (d === 1) return [...block, ...verses.map(v => verseFill(v, pool, true))];
      if (d === 2) return shuffle([...verses.map(v => verseFill(v, pool, true)), ...verses.map(v => verseFinish(v, pool)), verseRef(verses[0], pool), ...extra()]);
      return [...block, ...shuffle([...verses.map(v => verseFinish(v, pool)), ...verses.map(v => verseRef(v, pool)), ...extra()])];
    },
  };
}
const G3_ALL = [...G3, ...G3_MORE], G3_V = [...G3_VERSES, ...G3_MORE_VERSES];
const G3_ORDER = ['creation', 'fall', 'flood', 'babel', 'abraham', 'provide', 'israel', 'joseph', 'slavery', 'bush', 'plagues', 'redsea3', 'sinai', 'tabernacle', 'spies3', 'jericho',
  'gideon3', 'samson', 'ruth3', 'samuel3', 'saul3', 'david', 'davidking', 'solomon3', 'divided', 'carmel3', 'elisha', 'isaiah6', 'jonah3', 'josiah', 'jeremiah3', 'furnace3', 'daniel3',
  'esther3', 'return', 'nehemiah3'];
const g3Extra = (i: number) => () => i % 3 === 0 ? [whichFirst(), ...facts(G3_FACTS, 1)] : i % 3 === 1 ? [bookNext(OT), bookDivision()] : [timelineTiles(), bookBefore(OT)];
export const G3_WEEKS: Week[] = G3_ORDER.map((id, i) => passageWeek(G3_ALL.find(p => p.id === id)!, [G3_V[i]], G3_V, g3Extra(i), i % 3 !== 0));

import { G4_MORE, G4_MORE_VERSES } from './bible4More';
const G4_ALL = [...G4, ...G4_MORE], G4_V = [...G4_VERSES, ...G4_MORE_VERSES];
const G4_ORDER = ['forerunner', 'prophecy', 'annunciation', 'nativity', 'boyjesus', 'baptism4', 'temptation', 'calling', 'miracles', 'nicodemus4', 'well4', 'paralytic4',
  'matthew4', 'sermon', 'centurion4', 'storm4', 'jairus4', 'parables', 'kingdomparables', 'peter', 'transfiguration', 'prayer4', 'lost4', 'shepherd4', 'lazarus4',
  'richruler4', 'zacchaeus4', 'triumphal', 'temple4', 'supper4', 'peterdenial', 'cross', 'resurrection', 'emmaus4', 'ascension4', 'threeoffices'];
const g4Extra = (i: number) => () => i % 3 === 0 ? [iAm(), ...facts(G4_FACTS, 1)] : i % 3 === 1 ? [bookNext(NT), bookDivision()] : [...facts(G4_FACTS, 1), bookNext(OT)];
export const G4_WEEKS: Week[] = G4_ORDER.map((id, i) => {
  const p = G4_ALL.find(x => x.id === id); if (!p) throw new Error('missing passage ' + id);
  return passageWeek(p, [G4_V[i]], G4_V, g4Extra(i), i % 3 !== 0);
});

import { G5_MORE, G5_MORE_VERSES } from './bible5More';
const G5_ALL = [...G5, ...G5_MORE], G5_V = [...G5_VERSES, ...G5_MORE_VERSES];
const G5_ORDER = ['bigstory', 'scripture', 'godis5', 'pentecost', 'council4', 'ananias', 'stephen', 'philip5', 'saul5', 'cornelius5', 'antioch5', 'lystra5', 'council',
  'journeys', 'philippi5', 'berea', 'athens5', 'corinth5', 'ephesus5', 'miletus5', 'arrest5', 'agrippa5', 'shipwreck5', 'romansroad', 'love5', 'galatians5', 'armor',
  'philippians5', 'colossians5', 'timothy5', 'hebrews5', 'hebrews11', 'james5', 'peter5', 'john5', 'revelation'];
const g5Extra = (i: number) => () => i % 4 === 0 ? [...facts(DOCTRINE, 2)] : i % 4 === 1 ? [bookNext(i % 8 === 1 ? OT : NT), bookDivision()] : i % 4 === 2 ? [...facts(STUDY, 1), fruitItem()] : [armorItem(), bookBefore(NT)];
export const G5_WEEKS: Week[] = G5_ORDER.map((id, i) => {
  const p = G5_ALL.find(x => x.id === id); if (!p) throw new Error('missing passage ' + id);
  return passageWeek(p, [G5_V[i]], G5_V, g5Extra(i), i % 4 === 1 || i % 4 === 3);
});
