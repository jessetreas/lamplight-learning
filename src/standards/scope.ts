// Lamplight's scope and sequence: what every grade must teach, subject by subject.
// Built from the standards public and Christian schools hold K-5 children to (the Common Core
// clusters for math and English, the K-5 science and social studies sequence most states use,
// and the handwriting and Bible sequence Christian schools follow), so nothing a child needs is skipped.
// tests/scope.test.ts checks every line here against the weeks of the course for that grade.
import { Grade, SubjectId } from '../core/types';

export type Std = { id: string; subject: SubjectId; grade: Grade; strand: string; text: string; match: RegExp };

const S: Std[] = [];
const add = (subject: SubjectId, grade: Grade, strand: string, list: [string, RegExp][]) =>
  list.forEach(([text, match], i) => S.push({ id: `${subject}.${grade}.${strand.toLowerCase().replace(/[^a-z]+/g, '-')}.${i + 1}`, subject, grade, strand, text, match }));

/* ================= MATH ================= */
add('math', 0, 'Counting and cardinality', [
  ['Count to 100 by ones and by tens', /numbers to 100|count by 10s/i],
  ['Count forward from any number; say the number before and after', /before and after|counting to 20/i],
  ['Write numbers 0 to 20', /writing numbers/i],
  ['Count objects; the last number said tells how many', /counting to (5|10)/i],
  ['Compare groups and numbers: more, fewer, the same', /bigger and smaller|comparing to 20|greater than/i],
]);
add('math', 0, 'Operations', [
  ['Add and take away within 10 with objects and pictures', /adding to 10|taking away from 10/i],
  ['Solve add and take-away story problems', /story problems/i],
  ['Break numbers to 10 into parts; find the number that makes 10', /making 10/i],
  ['Add and subtract within 5 quickly', /adding to 5|taking away from 5/i],
]);
add('math', 0, 'Place value', [['Numbers 11 to 19 are ten ones and some more ones', /numbers 11 to 20|teen numbers/i]]);
add('math', 0, 'Measurement and data', [
  ['Compare length and height: longer, shorter, taller', /longer|taller/i],
  ['Compare weight: heavier, lighter', /heavier/i],
  ['Sort objects into groups and count each group', /sort/i],
  ['Coins: penny, nickel, dime', /penny|coins/i],
  ['Tell time to the hour', /time to the hour/i],
  ['Days of the week and months of the year', /days|months|calendar/i],
]);
add('math', 0, 'Geometry', [
  ['Name flat shapes: circle, square, triangle, rectangle', /circles|squares/i],
  ['Name solid shapes: cube, sphere, cone, cylinder', /solid shapes/i],
  ['Position words: above, below, beside, in front of, behind', /above|position|where is it/i],
  ['Patterns', /pattern/i],
]);

add('math', 1, 'Operations', [
  ['Add and subtract within 20 using strategies (making 10, doubles)', /adding to (14|18)|doubles/i],
  ['Fluency: add and subtract within 10', /adding to 10|subtracting from 10|fact speed/i],
  ['Fact families: addition and subtraction are related', /fact famil/i],
  ['Find the missing number in an equation', /missing number/i],
  ['The equal sign means "the same as"; true and false equations', /equal sign|true or false/i],
  ['Solve story problems within 20, including three numbers', /story problems to 18/i],
  ['Turn-around facts (order doesn\'t change the sum)', /turn-around|order property/i],
]);
add('math', 1, 'Place value', [
  ['Count, read and write numbers to 120', /numbers to 1[02]0/i],
  ['Tens and ones', /tens and ones/i],
  ['Compare two-digit numbers with >, <, =', /compare to 100/i],
  ['Ten more, ten less in your head', /ten more/i],
  ['Add a two-digit number and a one-digit number or ten', /adding two-digit/i],
]);
add('math', 1, 'Measurement and data', [
  ['Order objects by length; measure with units', /inches|measur/i],
  ['Tell time to the hour and half hour', /half hour/i],
  ['Coins: penny, nickel, dime, quarter; count money', /coins|counting money/i],
  ['Read and make simple graphs', /graphs/i],
]);
add('math', 1, 'Geometry', [
  ['Flat and solid shapes and their features', /shapes/i],
  ['Halves and fourths of shapes', /halves and fourths/i],
]);

add('math', 2, 'Operations', [
  ['Fluency: add and subtract within 20', /fact review|fact speed/i],
  ['One- and two-step story problems within 100', /two-step story/i],
  ['Odd and even numbers', /odd and even/i],
  ['Equal groups and arrays: the start of multiplication', /arrays|groups of/i],
]);
add('math', 2, 'Place value', [
  ['Hundreds, tens and ones; numbers to 1,000', /hundreds, tens/i],
  ['Expanded form, number names', /expanded/i],
  ['Compare three-digit numbers', /compare to 1,000/i],
  ['Skip count by 5s, 10s and 100s', /ten more|counting by|skip/i],
  ['Add and subtract within 100 with regrouping', /regrouping/i],
  ['Add and subtract within 1,000', /three-digit/i],
  ['Add up to four two-digit numbers', /adding three numbers|four numbers/i],
]);
add('math', 2, 'Measurement and data', [
  ['Measure in inches, feet, centimeters and meters', /inches and feet|centimeters/i],
  ['Estimate lengths; compare how much longer', /estimat|how much longer/i],
  ['Add and subtract on a number line', /number line/i],
  ['Time to five minutes; a.m. and p.m.', /5 minutes|a\.m\./i],
  ['Money: dollars and coins, money stories', /money/i],
  ['Picture graphs, bar graphs and line plots', /graphs/i],
]);
add('math', 2, 'Geometry', [
  ['Shapes by sides and angles', /shapes and sides/i],
  ['Split shapes into equal parts: halves, thirds, fourths', /fractions/i],
]);

add('math', 3, 'Operations', [
  ['What multiplication and division mean', /what multiplication|what division/i],
  ['Multiplication facts through 10 (and 11, 12)', /times|all the times tables/i],
  ['Division facts', /divide by/i],
  ['Properties: turn-around, grouping and breaking apart (distributive)', /propert/i],
  ['Two-step problems with all four operations', /two-step/i],
  ['Number patterns and rules', /pattern|rules/i],
]);
add('math', 3, 'Place value', [
  ['Round to the nearest 10 or 100', /rounding/i],
  ['Add and subtract within 1,000 fluently', /adding big|subtracting big/i],
  ['Multiply by multiples of 10', /multiples of 10|times 5 and 10/i],
]);
add('math', 3, 'Fractions', [
  ['Unit fractions and fractions as parts of a whole', /^fractions$/i],
  ['Fractions on a number line', /number line/i],
  ['Equivalent fractions', /equal fractions|equivalent/i],
  ['Compare fractions', /comparing fractions/i],
]);
add('math', 3, 'Measurement and data', [
  ['Time to the minute and elapsed time', /elapsed/i],
  ['Liquid volume and mass', /liquid and weight/i],
  ['Scaled picture and bar graphs; line plots', /graphs and line plots/i],
  ['Area by counting squares and multiplying', /area/i],
  ['Perimeter', /perimeter/i],
]);
add('math', 3, 'Geometry', [['Quadrilaterals: rhombus, rectangle, square, trapezoid', /quadrilateral/i]]);

add('math', 4, 'Operations', [
  ['Multiplicative comparison ("three times as many")', /times as many|comparison/i],
  ['Multistep word problems; remainders that make sense', /problem solving|remainders/i],
  ['Factors, multiples, prime and composite', /factors|prime/i],
  ['Number and shape patterns', /pattern/i],
]);
add('math', 4, 'Place value', [
  ['Place value to one million; round', /millions|rounding big/i],
  ['Add and subtract with the standard method', /adding and subtracting/i],
  ['Multiply up to four digits by one digit, two by two digits', /times 1-digit|times 2-digit/i],
  ['Divide up to four digits by one digit', /long division/i],
]);
add('math', 4, 'Fractions', [
  ['Equivalent fractions and comparing', /equivalent fractions|comparing fractions/i],
  ['Add and subtract fractions with like denominators; mixed numbers', /adding fractions|mixed numbers/i],
  ['Multiply a fraction by a whole number', /fraction of a number|fraction times/i],
  ['Decimals for tenths and hundredths; compare decimals', /tenths|comparing decimals/i],
]);
add('math', 4, 'Measurement and data', [
  ['Convert units within one system; area and perimeter formulas', /measurement|area and perimeter/i],
  ['Line plots with fractions', /line plots/i],
  ['Angles: measure and draw with a protractor', /angles/i],
]);
add('math', 4, 'Geometry', [
  ['Lines, rays, parallel and perpendicular; classify shapes', /lines and shapes/i],
  ['Line symmetry', /symmetry/i],
]);

add('math', 5, 'Operations', [
  ['Order of operations with parentheses; write expressions', /order of operations|expressions/i],
  ['Number patterns on a graph', /pattern|coordinate/i],
]);
add('math', 5, 'Place value', [
  ['Powers of 10 and exponents', /powers of 10|exponents/i],
  ['Multiply multi-digit numbers fluently', /multiplying big/i],
  ['Divide by two-digit divisors', /2-digit numbers/i],
  ['Decimal place value to thousandths; round decimals', /decimal place|rounding decimals/i],
  ['Add, subtract, multiply and divide decimals', /decimal operations/i],
]);
add('math', 5, 'Fractions', [
  ['Add and subtract unlike fractions', /unlike fractions/i],
  ['Multiply fractions', /multiplying fractions/i],
  ['Divide with unit fractions and whole numbers', /dividing fractions|dividing with fractions/i],
  ['Fraction story problems', /fraction story/i],
]);
add('math', 5, 'Measurement and data', [
  ['Convert measurement units', /conversions/i],
  ['Volume of rectangular prisms', /volume/i],
  ['Line plots, mean, median, mode', /mean, median/i],
]);
add('math', 5, 'Geometry', [
  ['Coordinate grid', /coordinate/i],
  ['Classify two-dimensional figures in a hierarchy', /classif|angles and triangles/i],
]);
add('math', 5, 'Ratios and more', [
  ['Ratios and percents (preparing for 6th grade)', /ratios|percents/i],
  ['Integers and simple equations', /integers|equations/i],
]);

/* ================= PHONICS AND READING FOUNDATIONS ================= */
add('phonics', 0, 'Phonological awareness', [
  ['Hear and make rhymes', /rhym|family/i],
  ['Hear first, middle and last sounds', /short|letters/i],
  ['Blend and segment sounds in three-letter words', /family|short/i],
]);
add('phonics', 0, 'Phonics', [
  ['Every letter\'s name and its main sound', /letters/i],
  ['Short vowel words (CVC)', /short/i],
  ['Digraphs sh, ch, th', /sh says|ch and th/i],
  ['Beginning blends', /blends/i],
  ['High-frequency sight words', /sight words/i],
]);
add('phonics', 1, 'Phonics', [
  ['Blends and digraphs', /blends|digraph/i],
  ['Silent e (long vowels)', /silent e/i],
  ['Vowel teams ai, ay, ee, ea, oa, ow', /ai and ay|ee and ea|oa/i],
  ['R-controlled vowels', /bossy r|er, ir/i],
  ['Diphthongs ou, ow, oi, oy', /ou and ow|oi and oy/i],
  ['Endings -s, -es, -ing, -ed', /adding/i],
  ['Two-syllable and compound words', /syllable|compound/i],
]);
add('phonics', 2, 'Phonics', [
  ['Long vowel spellings', /long [aeiou]/i],
  ['Complex vowels: oo, ew, aw, au', /oo, ew|aw, au/i],
  ['Prefixes and suffixes', /prefix|suffix/i],
  ['Spelling rules: doubling, drop e, y to i', /doubling|dropping|changing y/i],
  ['Syllable types and dividing words', /syllable|vccv/i],
]);
add('phonics', 3, 'Phonics', [
  ['Multisyllable words', /vcv|syllables|long words/i],
  ['Prefixes and suffixes and what they mean', /prefix|suffix/i],
  ['Latin roots and Greek parts', /root|greek/i],
  ['Irregular spellings', /ough|ie and ei|silent/i],
]);

/* ================= READING ================= */
const rd = (g: Grade, list: [string, RegExp][]) => add('reading', g, 'Comprehension', list);
rd(0, [['Retell a story with key details', /retell/i], ['Characters, setting and events', /character|setting/i], ['Ask and answer questions about a text', /question/i], ['Read and understand simple books', /i see|a cat/i]]);
rd(1, [['Retell stories and the lesson they teach', /retell|lesson/i], ['Characters, setting, major events', /character|setting/i], ['Main topic and key details', /main topic|main idea/i], ['Text features: headings, pictures, captions', /text features/i], ['Fiction or nonfiction', /fiction/i]]);
rd(2, [['Sequence of events', /sequence/i], ['Main idea and details', /main idea/i], ['Character feelings and changes', /character/i], ['Cause and effect', /cause/i], ['Author\'s purpose', /author'?s purpose/i], ['Fables and their morals', /fable|moral/i], ['Compare two texts on a topic', /compare/i]]);
rd(3, [['Main idea and supporting details', /main idea/i], ['Theme and moral', /theme|moral/i], ['Point of view', /point of view/i], ['Text features and text structure', /text features|structure/i], ['Context clues', /context clues/i], ['Fact and opinion', /fact and opinion/i], ['Poetry: rhythm and lines', /poem|poetry|wind|swing/i], ['Summarize', /summar/i]]);
rd(4, [['Theme and summary', /theme|summar/i], ['Inference with evidence', /infer/i], ['Compare first- and third-person', /point of view|person/i], ['Text structure: cause, compare, problem-solution', /structure/i], ['Figurative language', /figurative|simile/i], ['Primary and secondary sources', /source/i], ['Poetry, drama and prose', /poem|poetry|drama|ride/i]]);
rd(5, [['Quote accurately to support inferences', /infer|evidence/i], ['Theme across stories', /theme/i], ['Point of view and narrator', /point of view|narrator/i], ['Compare structures of texts', /structure/i], ['Author\'s argument and evidence', /argument|persuasive|should/i], ['Figurative language', /simile|metaphor|figurative/i], ['Poetry', /poem|poetry|blacksmith/i], ['Biography and history texts', /biograph|history|gettysburg|bill of rights/i]]);

/* ================= LANGUAGE (grammar, usage, mechanics, vocabulary) ================= */
add('language', 0, 'Grammar and mechanics', [
  ['Capital at the start of a sentence and for I and names', /capital/i],
  ['End marks: period, question mark, exclamation point', /mark|punctuation/i],
  ['Nouns and verbs', /naming words|action words/i],
  ['One and more than one (plural -s)', /more than one/i],
  ['Question words and asking sentences', /asking/i],
  ['Position words', /where is it/i],
]);
add('language', 0, 'Vocabulary', [['Opposites and same meaning', /opposites|same/i], ['Sort words into groups', /sorting/i], ['Describing words', /describing/i]]);
add('language', 1, 'Grammar and mechanics', [
  ['Complete sentences and the four kinds', /complete sentences|statements|commands/i],
  ['Common and proper nouns; plurals; possessives', /nouns|possessive/i],
  ['Verbs and past tense', /verbs/i],
  ['Adjectives and pronouns', /adjectives|pronouns/i],
  ['Capitals for dates and names; commas in dates', /capital|days and months/i],
  ['Contractions', /contractions/i],
  ['Joining sentences with and, but, or', /joining/i],
]);
add('language', 1, 'Vocabulary', [['Synonyms, antonyms, compound words', /synonyms|antonyms|compound/i], ['ABC order', /abc order/i]]);
add('language', 2, 'Grammar and mechanics', [
  ['Collective and irregular plural nouns', /irregular plurals/i],
  ['Pronouns including reflexive', /pronouns/i],
  ['Past tense of irregular verbs', /irregular verbs/i],
  ['Adjectives and adverbs', /adverbs/i],
  ['Simple and compound sentences', /combining|compound/i],
  ['Commas in greetings, dates and lists; apostrophes', /commas|contractions|possessive/i],
  ['Quotation marks', /quotation/i],
]);
add('language', 2, 'Vocabulary', [['Prefixes and suffixes', /prefixes|suffixes/i], ['Dictionary and guide words', /guide words/i], ['Synonyms and antonyms', /synonyms/i]]);
add('language', 3, 'Grammar and mechanics', [
  ['Nouns, pronouns, verbs, adjectives, adverbs and their jobs', /parts of speech/i],
  ['Simple verb tenses', /past, present/i],
  ['Subject-verb and pronoun agreement', /agreement/i],
  ['Comparative and superlative', /comparative/i],
  ['Conjunctions; compound and complex sentences', /conjunctions|compound sentences/i],
  ['Capitals in titles; commas and quotation marks in dialogue', /titles|quotation/i],
  ['Prepositions', /prepositions/i],
]);
add('language', 3, 'Vocabulary', [['Prefixes, suffixes, roots', /prefixes/i], ['Multiple-meaning words', /multiple-meaning/i], ['Similes, metaphors, idioms', /similes|idioms/i], ['Dictionary skills', /dictionary/i]]);
add('language', 4, 'Grammar and mechanics', [
  ['Relative pronouns and adverbs', /pronouns/i],
  ['Progressive verb tenses; helping verbs', /verb tenses|helping/i],
  ['Prepositional phrases', /prepositional/i],
  ['Fragments and run-ons', /fragments/i],
  ['Commonly confused words (to, too, two)', /homophones/i],
  ['Commas and quotation marks; titles', /commas|quotation/i],
  ['Compound subjects, predicates and sentences', /compound/i],
]);
add('language', 4, 'Vocabulary', [['Greek and Latin affixes and roots', /prefixes/i], ['Similes, metaphors, idioms, adages', /figurative/i], ['Analogies, synonyms and antonyms', /analogies/i]]);
add('language', 5, 'Grammar and mechanics', [
  ['Conjunctions, prepositions, interjections', /conjunctions|interjections/i],
  ['Perfect verb tenses', /perfect/i],
  ['Correlative conjunctions', /correlative/i],
  ['Commas after introductory parts and in direct address', /commas/i],
  ['Semicolons and colons', /semicolons/i],
  ['Titles: underline, italics, quotation marks', /titles/i],
  ['Clauses and complex sentences', /clauses|complex/i],
]);
add('language', 5, 'Vocabulary', [['Greek and Latin roots', /roots/i], ['Figurative language, connotation', /figurative|connotation/i], ['Analogies and multiple meanings', /analogies|multiple/i]]);

/* ================= SPELLING ================= */
add('spelling', 1, 'Spelling', [['Short vowel and blend words', /short vowel|blends/i], ['Silent e words', /silent e/i], ['Vowel teams', /ai and ay|ee and ea/i], ['Endings', /adding/i]]);
add('spelling', 2, 'Spelling', [['Long vowel patterns', /long [aeiou]/i], ['R-controlled and diphthongs', /ar, or|ou and ow/i], ['Rules for adding endings', /doubling|dropping|changing y/i], ['Prefixes and suffixes', /prefixes|suffixes/i]]);
add('spelling', 3, 'Spelling', [['Multisyllable patterns', /vcv|syllables/i], ['Prefixes and suffixes', /prefixes|suffixes/i], ['Homophones and homographs', /homophones|homographs/i], ['Roots', /root/i]]);
add('spelling', 4, 'Spelling', [['Vowel patterns in long words', /long [aeiou]|vowels/i], ['Syllable division patterns', /vccv|vcv/i], ['Suffixes and prefixes', /suffix|prefix/i], ['Greek and Latin parts', /greek|latin/i], ['Content-area words', /math words|science words/i]]);
add('spelling', 5, 'Spelling', [['Unstressed syllables', /unstressed/i], ['Suffixes -ance, -ence, -able, -ible', /-ance|-able/i], ['Latin and Greek roots', /roots/i], ['Assimilated prefixes', /assimilated/i], ['Content-area words', /math words|science words/i]]);

/* ================= WRITING ================= */
const wr = (g: Grade, hand: [string, RegExp][], comp: [string, RegExp][]) => { add('writing', g, 'Handwriting', hand); add('writing', g, 'Composition', comp); };
wr(0,
  [['Pencil grip and posture', /grip|ready to write/i], ['Lines and curves: pre-writing strokes', /lines and curves|strokes/i], ['Every lowercase letter', /lowercase|letters [a-z]/i], ['Every capital letter', /capital/i], ['Numbers 0 to 20', /numbers/i], ['Write my name', /my name/i]],
  [['Draw and write to tell about a picture', /draw and write|tell about/i], ['Write a simple sentence with a capital and a period', /sentence/i], ['Spaces between words', /spaces/i]]);
wr(1,
  [['Neat print letters on the lines; letter size', /letter size|tall, small|on the line/i], ['Spacing between letters and words', /spacing|spaces/i], ['Copy a sentence neatly', /copy/i]],
  [['Write complete sentences', /complete sentences/i], ['Personal narrative: a few events in order', /narrative|true story/i], ['Opinion with a reason', /opinion/i], ['Informative: name a topic, give facts', /informative|how-to|facts/i], ['Friendly letter and thank-you note', /letter|thank/i]]);
wr(2,
  [['Print mastery and speed', /print/i], ['Begin cursive: lowercase strokes and letters', /cursive/i]],
  [['Paragraph: topic sentence, details, closing', /paragraph/i], ['Narrative with a beginning, middle and end', /narrative|beginning, middle/i], ['Opinion with reasons and linking words', /opinion/i], ['Informative with facts and definitions', /informative|report/i], ['Revise and edit: add details, fix capitals and punctuation', /revise|edit/i], ['Poetry', /poem|poetry/i]]);
wr(3,
  [['All cursive lowercase and capital letters', /cursive capital|cursive lowercase|cursive letters/i], ['Cursive words and sentences', /cursive words|cursive sentence/i]],
  [['Paragraphs with transitions', /paragraph|transition/i], ['Narrative with dialogue', /dialogue|narrative/i], ['Opinion piece with reasons and a conclusion', /opinion/i], ['Informative report with facts and a conclusion', /report|informative/i], ['Friendly and business letters', /letter/i], ['Revise, edit, publish', /revise|edit/i], ['Research: take notes from sources', /notes|research/i]]);
wr(4,
  [['Cursive fluency: copy passages and Scripture', /cursive/i]],
  [['Multi-paragraph narrative with description', /narrative|descriptive/i], ['Opinion essay with organized reasons', /opinion|persuasive/i], ['Informative essay with headings and facts', /informative|report|essay/i], ['Summaries', /summar/i], ['Research report with sources', /research/i], ['Revise for word choice; edit', /revise|word choice/i], ['Poetry and Scripture response', /poem|poetry|scripture|psalm/i]]);
wr(5,
  [['Cursive fluency and speed', /cursive/i]],
  [['Five-paragraph essay', /five-paragraph|essay/i], ['Persuasive writing with evidence', /persuasive|argument/i], ['Narrative with pacing and dialogue', /narrative|dialogue/i], ['Research report citing sources', /research|cite/i], ['Compare and contrast', /compare/i], ['Revise and edit independently', /revise|edit/i], ['Testimony and devotional writing', /testimony|devotional/i]]);

/* ================= BIBLE ================= */
// K-2 walk through the whole Bible each year in stories; 3rd is an Old Testament survey that looks
// ahead to the promised Saviour, 4th the life of Christ, 5th the church in Acts and the letters.
for (const g of [0, 1, 2] as Grade[]) add('bible', g, 'Bible', [['Old Testament stories and people', /creation|noah|abraham|moses|joseph|david|daniel|genesis|exodus|kings|esther|ruth|joshua|elijah/i], ['Life and teaching of Jesus', /jesus|parable|gospel|sermon/i], ['Memory verses', /verse|memory|psalm/i]]);
add('bible', 3, 'Old Testament survey', [['Creation, fall and flood', /creation|sin enters|flood/i], ['The patriarchs and Joseph', /abraham|jacob|joseph/i], ['Exodus, the Law and the tabernacle', /plagues|sinai|tabernacle/i], ['Judges, kings and prophets', /gideon|king|elijah|prophet/i], ['Exile and return', /daniel|esther|ezra|walls/i], ['The promised Saviour in the Old Testament', /promise|provide|send me/i], ['Memory verses', /verse/i], ['Books of the Old Testament in order; finding references', /books of the bible/i]]);
add('bible', 4, 'Life of Christ', [['Prophecies fulfilled in Jesus', /promises of a saviour|prepare the way/i], ['Birth and childhood', /shepherds|father's house/i], ['Miracles', /signs|wind obeys|only believe/i], ['Parables and teaching', /parable|sermon|stories with a meaning/i], ['Death, resurrection and ascension', /cross|risen|ascension/i], ['Memory verses', /verse/i], ['Books of the New Testament; Bible divisions', /books of the bible/i]]);
add('bible', 5, 'Church and doctrine', [['The big story of the Bible and how we got it', /big story|got the bible/i], ['The early church in Acts', /pentecost|stephen|council/i], ['Paul\'s journeys and letters', /paul|journeys|romans/i], ['Doctrine: who God is, salvation, the Christian life', /who god is|romans road|walk in the spirit|armour/i], ['Faith and hope (Hebrews to Revelation)', /heroes of faith|heaven|hope/i], ['Memory verses', /verse/i], ['All 66 books in order', /books of the bible/i]]);

/* ================= SCIENCE ================= */
const sc = (g: Grade, list: [string, RegExp][]) => add('science', g, 'Science', list);
sc(0, [['Five senses', /seeing|hearing|touch/i], ['Weather and seasons', /weather|spring|winter/i], ['Plants and animals and their needs', /plants|animals/i], ['Pushes and pulls', /push/i], ['Sun warms the earth', /sun/i], ['Caring for the earth', /taking care/i]]);
sc(1, [['Light and sound', /light|sound/i], ['Sun, moon and stars patterns', /sun, earth|stars|moon/i], ['Plant and animal parts; young and parents', /parts of a plant|life cycle|baby|mammals/i], ['Living and nonliving', /living/i], ['Habitats', /habitats/i]]);
sc(2, [['Properties of matter; heating and cooling', /matter/i], ['Earth changes: erosion, volcanoes', /erosion|volcano/i], ['Water cycle and landforms', /water cycle/i], ['Plant needs and seed dispersal', /plant needs|seeds/i], ['Habitats and food chains', /food chains|ecosystems/i], ['Fossils and earth history', /fossil/i]]);
sc(3, [['Forces, motion and magnets', /forces|magnets/i], ['Life cycles and traits', /life cycle|traits|reproduction/i], ['Environments and adaptations', /biomes|habitat|rainforest/i], ['Weather and climate', /weather|climate/i], ['Engineering design', /engineering/i], ['Rocks and soil', /rock|soil/i]]);
sc(4, [['Energy and its transfer', /energy/i], ['Waves, light and sight', /waves|light/i], ['Plant and animal structures and senses', /structures|senses/i], ['Earth\'s surface processes; earthquakes and volcanoes', /surface|earthquake|volcano/i], ['Energy resources', /fuels|resources/i], ['Body systems', /digestive|circulatory|respiratory/i]]);
sc(5, [['Matter is made of particles; reactions', /atoms|reactions/i], ['Energy flows in ecosystems', /energy flow|ecosystems/i], ['Earth\'s systems: atmosphere, oceans', /atmosphere|oceans/i], ['Sun, stars, gravity, orbits', /stars|gravity|solar/i], ['Cells and heredity', /cells|dna/i], ['Human body systems', /body systems/i]]);

/* ================= HERITAGE (history, geography, citizenship, economics) ================= */
const hi = (g: Grade, list: [string, RegExp][]) => add('history', g, 'Heritage', list);
hi(0, [['Family, home, school, church', /family|school|church/i], ['Community helpers', /helpers/i], ['Maps and directions', /maps|directions/i], ['Country, flag, Pledge, President', /flag|pledge|president/i], ['Holidays and heroes', /thanksgiving|washington|lincoln/i], ['Needs, wants and money', /needs|money/i]]);
hi(1, [['Then and now; timelines', /then and now|timelines/i], ['Map skills: key, compass rose, globe', /map skills/i], ['Native Americans and Pilgrims', /native|pilgrims/i], ['Founding: independence, symbols, voting', /independence|voting/i], ['Producers, consumers, saving', /producers|saving/i], ['Neighbors: Mexico and Canada', /mexico|canada/i]]);
hi(2, [['Ancient world: Egypt, Greece, Rome', /egypt|greece|rome/i], ['Early church and missions', /early church|missionaries/i], ['Exploration and colonies', /explorers|colonies|jamestown/i], ['Constitution and three branches', /constitution|branches/i], ['Continents and countries', /continents|africa|europe/i], ['Economics: scarcity and trade', /scarcity|trade/i]]);
hi(3, [['Latitude, longitude, kinds of maps', /geography tools|types of maps/i], ['Communities and local, state, national government', /government|community/i], ['Regions of the United States', /northeast|southeast|midwest|southwest|the west/i], ['Native peoples and explorers', /native|explorers/i], ['Economics: supply, demand, entrepreneurs, banks', /economics|entrepreneur|banks/i], ['World communities', /world communities/i]]);
hi(4, [['Exploration and the thirteen colonies', /exploration|colonies|jamestown/i], ['The American Revolution', /revolution|declaration|lexington/i], ['The Constitution and Bill of Rights', /constitution|bill of rights|checks/i], ['Westward expansion', /louisiana|moving west|texas/i], ['Slavery, abolition and the Civil War', /slavery|abolition|civil war/i], ['Reading primary sources', /sources/i]]);
hi(5, [['Reconstruction and industry', /reconstruction|industr|invention/i], ['World Wars and the Depression', /world war|depression/i], ['Civil rights', /civil rights/i], ['Cold War and space', /cold war|space/i], ['How government works today', /bill becomes|courts|elections/i], ['World geography and the global church', /world geography|persecuted|missions/i]]);

export const STANDARDS = S;
