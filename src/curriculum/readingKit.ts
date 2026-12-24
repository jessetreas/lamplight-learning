// Shared pieces for the Reading course: a week built around one story or passage, plus
// short comprehension-skill drills (main idea, sequence, cause and effect, fact and opinion,
// inference, genre) that run on day 2 alongside the week's story.
import { Item, mc, one, pick, shuffle } from '../core/types';
import { Pa, Q, passageBlock } from './bibleKit';
import { Day, Week } from './year';
import { focusItems, focusTags, focusTeach } from './readingSkills';

export const R = (id: string, title: string, text: string, qs: Q[], ref = ''): Pa => ({ id, title, ref, text, qs });

const DRILLS: Record<string, (() => Item)[]> = {
  main: [
    () => mc('What is the main idea? "Bees fly from flower to flower. They collect nectar. They make honey in their hive."', 'Bees work to make honey.', ['Flowers are pretty.', 'Hives are small.']),
    () => mc('What is the main idea? "Ducks have webbed feet. They paddle fast. Oil on their feathers keeps them dry."', 'Ducks are made for the water.', ['Ducks are yellow.', 'Feathers are soft.']),
    () => mc('What is the main idea? "We packed sandwiches. We spread a blanket. We ate under a tree."', 'We had a picnic.', ['We like trees.', 'Blankets are warm.']),
  ],
  sequence: [
    () => ({ k: 'tiles', say: 'Put these in order.', answer: ['Plant the seed.', 'Water it every day.', 'Watch it grow.', 'Pick the flower.'], tiles: shuffle(['Plant the seed.', 'Water it every day.', 'Watch it grow.', 'Pick the flower.']), joiner: ' ' }),
    () => ({ k: 'tiles', say: 'Put these in order.', answer: ['Wake up.', 'Get dressed.', 'Eat breakfast.', 'Go to school.'], tiles: shuffle(['Wake up.', 'Get dressed.', 'Eat breakfast.', 'Go to school.']), joiner: ' ' }),
    () => ({ k: 'tiles', say: 'Put these in order.', answer: ['The egg cracked.', 'A chick came out.', 'The chick grew.', 'It became a hen.'], tiles: shuffle(['The egg cracked.', 'A chick came out.', 'The chick grew.', 'It became a hen.']), joiner: ' ' }),
  ],
  cause: [
    () => mc('Why did the ice melt? "The sun came out, and the ice melted."', 'The sun came out.', ['It was night.', 'It snowed.']),
    () => mc('What happened because Ben forgot his umbrella?', 'He got wet in the rain.', ['He found a dollar.', 'He won a race.']),
    () => mc('Why was the plant drooping? "No one watered the plant for a week."', 'It had no water.', ['It had too much sun.', 'It was new.']),
  ],
  fact: [
    () => mc('Which is a fact?', 'A week has seven days.', ['Mondays are the worst day.', 'Pizza is the best food.']),
    () => mc('Which is an opinion?', 'Summer is the most fun season.', ['Summer comes after spring.', 'Summer has long days.']),
    () => mc('Which is a fact?', 'Whales live in the ocean.', ['Whales are beautiful.', 'Whales are the best animals.']),
  ],
  infer: [
    () => mc('Read: "Lily grabbed her coat, mittens, and hat." What is the weather probably like?', 'Cold', ['Hot', 'Rainy and warm']),
    () => mc('Read: "Max yawned and rubbed his eyes." How does Max feel?', 'Sleepy', ['Angry', 'Hungry']),
    () => mc('Read: "Everyone shouted, Surprise!" What is probably happening?', 'A surprise party', ['A test', 'A storm']),
  ],
  genre: [
    () => mc('A story with talking animals that teaches a lesson is called a...', 'fable', ['biography', 'news report']),
    () => mc('A true story about a real person\'s life is a...', 'biography', ['fairy tale', 'poem']),
    () => mc('Writing that gives facts about a real topic is...', 'nonfiction', ['fiction', 'a fable']),
    () => mc('Writing with rhythm, often in lines that rhyme, is...', 'poetry', ['a letter', 'a recipe']),
  ],
  purpose: [
    () => mc('Why would an author write a recipe?', 'To explain how to do something', ['To entertain with a story', 'To persuade you to vote']),
    () => mc('Why would an author write a funny story?', 'To entertain', ['To give directions', 'To list facts']),
    () => mc('Why would an author write an ad for a toy?', 'To persuade', ['To entertain', 'To teach history']),
  ],
};
export const drill = (kinds: string[]): Item => one(DRILLS[one(kinds)])();

/** A reading week: day 1 reads the story, day 2 adds skill drills, day 3 re-reads and reads aloud. */
export function readWeek(p: Pa, kinds: string[], readAloud = true, focus?: string): Week {
  const words = [...new Set((p.text.match(/(?<![A-Za-z'’])[A-Za-z]{4,9}(?![A-Za-z'’])/g) ?? []).map(w => w.toLowerCase()))];
  const teach = focus ? [focusTeach(focus)] : [];
  const skill = (n: number) => (focus ? focusItems(focus, n) : []);
  return {
    title: p.title, tags: ['reading', ...(focus ? focusTags(focus) : [])],
    days: [p.title, `Think about it: ${p.title}`, `Read it again: ${p.title}`],
    make: (d: Day) => {
      const block = passageBlock(p);
      if (d === 1) return [...teach, ...block];
      if (d === 2) return [...block, ...skill(3), drill(kinds)];
      const speak: Item[] = readAloud && words.length ? pick(words, 2).map(w => ({ k: 'speak', word: w })) : [];
      return [...block, ...speak, ...skill(2), drill(kinds)];
    },
  };
}
