// Composition practice for the Writing course: short lessons and questions about how good
// writing is built, from a first sentence in kindergarten to a five-paragraph essay in 5th grade.
// Children then write for real in their journal; these questions teach the parts.
import { Item, mc, shuffle } from '../core/types';

const q = (say: string, right: string, wrong: string[]) => () => mc(say, right, wrong);
const build = (say: string, words: string[]) => (): Item => ({ k: 'tiles', say, answer: words, tiles: shuffle(words), joiner: ' ' });

export type Topic = { teach: string[]; bank: (() => Item)[] };
export const COMP: Record<string, Topic> = {
  sentence: { teach: ['A sentence tells a whole idea.', 'It starts with a capital letter.', 'It ends with a period, a question mark, or an exclamation point.'], bank: [
    q('Which is a sentence?', 'The dog ran home.', ['the dog', 'ran home dog']),
    q('How should a sentence start?', 'with a capital letter', ['with a period', 'with a number']),
    q('Which sentence is written correctly?', 'We love to sing.', ['we love to sing', 'We love to sing']),
    build('Build the sentence.', ['God', 'made', 'the', 'stars.']),
    build('Build the sentence.', ['I', 'can', 'run', 'fast.']),
    q('What goes at the end of a telling sentence?', 'a period', ['a comma', 'a capital']),
  ] },
  spaces: { teach: ['We leave a space between words.', 'A finger space is about as wide as your pointer finger.', 'Spaces help readers see each word.'], bank: [
    q('Which is easier to read?', 'I see a cat.', ['Iseeacat.']),
    q('What do we put between words?', 'a space', ['a period', 'a dot']),
    q('How wide is a finger space?', 'about one finger', ['a whole hand', 'no space']),
    build('Put the words in order.', ['I', 'see', 'a', 'bug.']),
  ] },
  drawWrite: { teach: ['Writers can draw a picture first.', 'Then they write words that tell about the picture.', 'Tell who, what, and where.'], bank: [
    q('A picture shows a girl on a swing. Which sentence tells about it?', 'The girl is on a swing.', ['I like pie.', 'The cat is big.']),
    q('A picture shows a dog in the rain. Which words fit?', 'The dog is wet.', ['The sun is hot.', 'I see a car.']),
    q('Why do writers add words to pictures?', 'to tell more about it', ['to fill the page', 'no reason']),
  ] },
  complete: { teach: ['A complete sentence tells who or what (the naming part) and what happens (the telling part).', 'Without both parts, it is not complete.', 'Read it aloud: does it make sense by itself?'], bank: [
    q('Which is a complete sentence?', 'The bird sings.', ['The bird.', 'Sings in the tree.']),
    q('"Ran to the park." What is missing?', 'who ran (the naming part)', ['what happened', 'nothing']),
    q('"My big brother." What is missing?', 'what he did (the telling part)', ['who it is', 'nothing']),
    build('Build a complete sentence.', ['My', 'mom', 'reads', 'books.']),
    q('Which is complete?', 'We pray before dinner.', ['Before dinner.', 'We before.']),
  ] },
  narrative: { teach: ['A true story about you is a personal narrative.', 'Tell what happened first, next, and last.', 'Use words like first, then, and at the end. Tell how you felt.'], bank: [
    q('Which is the best first sentence for a story about a trip to the zoo?', 'Last Saturday, my family went to the zoo.', ['Zoos are big.', 'The end.']),
    q('Which word tells what happened next?', 'then', ['finally', 'once']),
    q('Which sentence tells a feeling?', 'I was so excited I could not sit still.', ['We drove a car.', 'It was Tuesday.']),
    build('Put the story in order.', ['First', 'we', 'packed.', 'Then', 'we', 'drove.']),
    q('A good story ending...', 'tells how it turned out or what you learned', ['starts a new story', 'lists colors']),
  ] },
  opinion: { teach: ['In opinion writing, you tell what you think.', 'Give reasons: because...', 'End by saying your opinion again.'], bank: [
    q('Which sentence states an opinion?', 'Spring is the best season.', ['Spring comes after winter.', 'Spring has 3 months.']),
    q('Which word introduces a reason?', 'because', ['the', 'and then']),
    q('"Dogs make great pets." Which is a reason?', 'They are loyal and love to play.', ['My cat is gray.', 'Dogs have tails.']),
    q('How should an opinion piece end?', 'by saying the opinion again', ['with a new topic', 'with a question about lunch']),
    q('Which linking word adds another reason?', 'also', ['but', 'once']),
  ] },
  informative: { teach: ['Informative writing teaches facts about a topic.', 'Name the topic, give facts, and end with a closing.', 'Use words that make facts clear, like first, also, and for example.'], bank: [
    q('Which is a fact to put in a report about frogs?', 'Frogs lay eggs in water.', ['Frogs are the best.', 'I want a frog.']),
    q('What does informative writing do?', 'teach facts', ['tell a made-up story', 'make you laugh']),
    q('Which is a good first sentence for a report about bees?', 'Bees are busy insects that make honey.', ['Bees are scary!', 'I like honey a lot.']),
    q('Which words introduce an example?', 'for example', ['once upon a time', 'the end']),
    q('Where can you find facts for a report?', 'a nonfiction book', ['a fairy tale', 'a dream']),
  ] },
  letter: { teach: ['A friendly letter has five parts.', 'The date, the greeting, the body, the closing, and your signature.', 'Put a comma after the greeting and after the closing.'], bank: [
    q('Which is a greeting?', 'Dear Grandma,', ['Love,', 'May 5, 2027']),
    q('Which is a closing?', 'Your friend,', ['Dear Sam,', 'I had fun.']),
    q('Where does the main message go?', 'the body', ['the greeting', 'the signature']),
    q('What goes after "Dear Grandpa"?', 'a comma', ['a period', 'a question mark']),
    q('A thank-you note tells...', 'what you are thankful for and why', ['a list of chores', 'a scary story']),
    q('A business letter is sent to...', 'a company or leader', ['your best friend', 'your pet']),
  ] },
  copy: { teach: ['Good writers form letters carefully.', 'Tall letters touch the top line. Small letters touch the dashed line.', 'Tails hang below the base line.'], bank: [
    q('Which letter is tall?', 'b', ['a', 'e']),
    q('Which letter has a tail below the line?', 'g', ['c', 'n']),
    q('Where does a small letter like "a" reach?', 'the dashed middle line', ['the top line', 'below the line']),
    q('Which is written neatly?', 'letters sitting on the base line', ['letters floating above the line']),
  ] },
  paragraph: { teach: ['A paragraph is a group of sentences about one main idea.', 'It starts with a topic sentence, adds detail sentences, and ends with a closing sentence.', 'Indent the first line.'], bank: [
    q('What does a topic sentence do?', 'tells the main idea of the paragraph', ['ends the paragraph', 'lists every detail']),
    q('Which is the best topic sentence for a paragraph about dogs helping people?', 'Dogs help people in many ways.', ['My dog is brown.', 'Cats are nice.']),
    q('Which detail belongs in a paragraph about the beach?', 'Waves crash on the warm sand.', ['Snow covers the mountains.', 'My pencil broke.']),
    q('What does it mean to indent?', 'start the first line a little to the right', ['skip a page', 'write in all capitals']),
    q('A closing sentence...', 'wraps up the main idea', ['starts a new topic', 'asks for snacks']),
    build('Put the paragraph in order.', ['Plants need care.', 'They need water.', 'They need sunlight.', 'With care, plants grow.']),
  ] },
  transitions: { teach: ['Transitions are words that link ideas.', 'Time: first, next, later, finally. Adding: also, in addition. Contrast: however, but.', 'They help readers follow your thinking.'], bank: [
    q('Which transition shows time?', 'later', ['however', 'also']),
    q('Which transition adds another idea?', 'in addition', ['first', 'however']),
    q('Which transition shows a contrast?', 'however', ['next', 'also']),
    q('"I wanted to play. ___, it was raining." Which fits?', 'However', ['First', 'Also']),
    q('"First, mix the flour. ___, add the eggs." Which fits?', 'Next', ['However', 'Finally']),
  ] },
  dialogue: { teach: ['Dialogue is what characters say.', 'Put their exact words inside quotation marks.', 'Start a new paragraph when a new person speaks.'], bank: [
    q('Which is written correctly?', '"Let\'s go," said Mom.', ['Let\'s go, said Mom.', '"Let\'s go, said Mom."']),
    q('What goes around the exact words someone says?', 'quotation marks', ['parentheses', 'periods']),
    q('When does a new paragraph start in dialogue?', 'when a new person speaks', ['every sentence', 'never']),
    q('Which is a dialogue tag?', 'whispered Ben', ['"I am here"', 'the end']),
    q('Which shows a character asking?', '"Where are you going?" asked Lily.', ['"Where are you going." asked Lily?']),
  ] },
  revise: { teach: ['Revising means making writing better.', 'Add details, choose stronger words, and take out what does not belong.', 'Read it aloud: does it make sense?'], bank: [
    q('Which sentence has more detail?', 'The fluffy white puppy chased a red ball.', ['The dog ran.']),
    q('Which is the stronger verb?', 'raced', ['went']),
    q('"We went to the park. It was fun." What would make this better?', 'details about what you saw and did', ['more periods', 'fewer words']),
    q('"I love soccer. Soccer is fun. Pizza is my favorite food." Which sentence does not belong?', 'Pizza is my favorite food.', ['I love soccer.', 'Soccer is fun.']),
    q('Revising is mostly about...', 'ideas and words', ['only spelling', 'only neatness']),
  ] },
  edit: { teach: ['Editing means fixing mistakes.', 'Check capitals, punctuation, and spelling. Use C.U.P.S.: Capitals, Usage, Punctuation, Spelling.', 'Read slowly, one word at a time.'], bank: [
    q('Which sentence is edited correctly?', 'On Sunday we went to church.', ['on sunday we went to church', 'On sunday we went to church']),
    q('"i like apples" needs...', 'a capital I and a period', ['nothing', 'a question mark']),
    q('Which word is spelled correctly?', 'friend', ['freind', 'frend']),
    q('What does the P in C.U.P.S. stand for?', 'Punctuation', ['Paper', 'Pencil']),
    q('Which needs a question mark?', 'Where is my hat', ['I found my hat', 'My hat is red']),
    q('Which shows correct usage?', 'She and I went home.', ['Her and me went home.']),
  ] },
  poetry: { teach: ['Poems paint pictures with few words.', 'They may rhyme and have rhythm, a beat.', 'Use your senses: what do you see, hear, smell, taste and feel?'], bank: [
    q('Which word rhymes with "light"?', 'bright', ['lamp', 'dark']),
    q('Which line uses a sense?', 'The crunchy leaves crackled under my feet.', ['I went outside.']),
    q('An acrostic poem uses...', 'the letters of a word to start each line', ['only numbers', 'no words']),
    q('A haiku has how many lines?', '3', ['5', '10']),
    q('The Psalms are...', 'poems and songs to God', ['stories about animals', 'recipes']),
  ] },
  notes: { teach: ['Researchers take notes in their own words.', 'Write key words, not whole sentences.', 'Write down where each fact came from.'], bank: [
    q('Which is a good note from "Octopuses have three hearts and blue blood"?', 'octopus: 3 hearts, blue blood', ['Octopuses have three hearts and blue blood.']),
    q('Why write down where facts came from?', 'so you can check them and give credit', ['to make it longer', 'no reason']),
    q('Which source is most trustworthy for a report on Mars?', 'NASA\'s website', ['a cartoon', 'a friend\'s guess']),
    q('Taking notes means writing...', 'key words in your own words', ['every word', 'nothing']),
  ] },
  summary: { teach: ['A summary tells the most important ideas briefly.', 'Leave out small details and your opinions.', 'Use your own words.'], bank: [
    q('Which is the best summary of the story of Noah?', 'God told Noah to build an ark, and God saved his family and the animals from the flood.', ['The ark was big.', 'I like animals.']),
    q('A summary should NOT include...', 'your opinion', ['the main idea', 'important events']),
    q('A summary is usually...', 'much shorter than the original', ['longer', 'exactly the same']),
    q('Which belongs in a summary of a passage on volcanoes?', 'Volcanoes form where melted rock rises through the crust.', ['I saw a volcano movie.', 'Lava is cool.']),
  ] },
  description: { teach: ['Descriptive writing helps readers picture a place, person, or thing.', 'Use sensory details and precise words.', 'Show, don\'t just tell: "her hands shook" instead of "she was scared."'], bank: [
    q('Which sentence shows instead of tells?', 'His knees knocked and his voice squeaked.', ['He was scared.']),
    q('Which detail uses the sense of smell?', 'the scent of fresh bread', ['a loud bell', 'a smooth stone']),
    q('Which is more precise?', 'a golden retriever', ['a dog']),
    q('Which describes a sound?', 'the crackle of the campfire', ['the red barn', 'the cold snow']),
  ] },
  essay: { teach: ['A five-paragraph essay has an introduction, three body paragraphs, and a conclusion.', 'The introduction ends with a thesis: the main point of the essay.', 'Each body paragraph proves one reason. The conclusion restates the thesis.'], bank: [
    q('Where does the thesis usually go?', 'at the end of the introduction', ['in the middle of the conclusion', 'in the title only']),
    q('How many body paragraphs are in a five-paragraph essay?', '3', ['5', '1']),
    q('What does each body paragraph do?', 'supports the thesis with one main reason', ['tells a new story', 'repeats the introduction']),
    q('What does a conclusion do?', 'restates the thesis and wraps up', ['adds a brand-new reason', 'asks the reader to stop']),
    q('Which is a thesis?', 'Reading every day makes students stronger learners in three ways.', ['I read a book.', 'Books have pages.']),
    q('A "hook" in an introduction...', 'grabs the reader\'s interest', ['ends the essay', 'lists sources']),
  ] },
  persuasive: { teach: ['Persuasive writing tries to convince the reader.', 'State a clear claim, give reasons with evidence, and answer the other side.', 'Use respectful, confident words.'], bank: [
    q('Which is a claim?', 'Our school should start a recycling program.', ['Recycling bins are blue.']),
    q('Which is strong evidence?', 'Our school throws away 300 pounds of paper each week.', ['Everyone thinks so.', 'It would be cool.']),
    q('What is a counterclaim?', 'an argument from the other side', ['your main claim', 'a summary']),
    q('Which is a respectful way to answer the other side?', 'Some say it costs too much; however, the city provides bins for free.', ['People who disagree are silly.']),
    q('Which word is persuasive?', 'should', ['was', 'is']),
  ] },
  compare: { teach: ['Compare-and-contrast writing shows how two things are alike and different.', 'You can write about one thing, then the other, or go point by point.', 'Use signal words: both, similarly, however, on the other hand.'], bank: [
    q('Which signal word shows a difference?', 'on the other hand', ['similarly', 'both']),
    q('Which signal word shows a likeness?', 'similarly', ['however', 'unlike']),
    q('Point-by-point organization means...', 'comparing both things on each point in turn', ['writing only about one thing', 'listing words']),
    q('A Venn diagram helps you...', 'sort likenesses and differences', ['count words', 'check spelling']),
  ] },
  cite: { teach: ['When you use someone else\'s words or facts, give credit.', 'Name the author or website, the title, and the date.', 'Put exact words in quotation marks.'], bank: [
    q('Why do writers cite sources?', 'to give credit and show where facts came from', ['to make it longer', 'to confuse readers']),
    q('What goes around exact words copied from a source?', 'quotation marks', ['parentheses', 'nothing']),
    q('Using someone\'s words without credit is...', 'plagiarism', ['a summary', 'a citation']),
    q('Which is part of a citation?', 'the author\'s name', ['your favorite color', 'the weather']),
  ] },
  testimony: { teach: ['A testimony tells what God has done in your life.', 'Be honest and specific: what happened, what you learned, and how God helped.', 'Devotional writing responds to a Bible verse: what it says, what it means, how to live it.'], bank: [
    q('A testimony tells...', 'what God has done in your life', ['a made-up story', 'a list of rules']),
    q('A devotional response to a verse should include...', 'what it means and how to live it', ['only the verse number', 'a joke']),
    q('Which is specific?', 'When I was afraid at my new school, I prayed and God gave me a friend.', ['God is good.']),
    q('Psalm 107:2 says, "Let the redeemed of the LORD say so." It encourages us to...', 'tell what God has done', ['stay silent', 'forget the past']),
  ] },
  headings: { teach: ['Long informative pieces can use headings.', 'Each heading names the part below it.', 'Facts under a heading should match it.'], bank: [
    q('Under the heading "What Bears Eat," which fact belongs?', 'Bears eat berries, fish, and insects.', ['Bears sleep in winter.', 'Bears have cubs.']),
    q('Why use headings?', 'to organize and help readers find information', ['to make it look long', 'no reason']),
    q('Which is a good heading for facts about where whales live?', 'Whale Habitats', ['The End', 'Hello']),
  ] },
  wordChoice: { teach: ['Strong writers choose exact words.', 'Replace tired words like good, nice and said with precise ones.', 'Use a thesaurus, but choose words you understand.'], bank: [
    q('Which word is stronger than "said" for someone upset?', 'snapped', ['said', 'talked']),
    q('Which is more precise than "nice"?', 'generous', ['nice', 'okay']),
    q('Which sentence has stronger word choice?', 'The storm battered the coast.', ['The storm was bad.']),
    q('A thesaurus gives...', 'synonyms', ['spellings only', 'maps']),
  ] },
};
