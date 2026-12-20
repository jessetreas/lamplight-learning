// The worlds a child can pick. Every lesson is the same in every world; the world changes
// the pictures, the guide character, what the child is called, and what they collect.

export type WorldId = 'kingdom' | 'dino' | 'build' | 'space' | 'pirate' | 'forest' | 'safari';

export type World = {
  id: WorldId;
  name: string;            // "Princess Kingdom"
  title: string;           // what the guide calls the child when their name has no recording: "Princess"
  guide: string;           // the guide character's name
  treasure: string;        // what they collect: "jewels"
  treasureOne: string;     // "jewel"
  emoji: string;           // small icon for the picker
  palette: { main: string; deep: string; soft: string; ink: string; accent: string; card: string };
};

export const WORLDS: World[] = [
  { id: 'kingdom', name: 'Princess Kingdom', title: 'Princess', guide: 'Rosie', treasure: 'jewels', treasureOne: 'jewel', emoji: '👑',
    palette: { main: '#ff6fae', deep: '#d9417f', soft: '#ffe3f0', ink: '#4a2340', accent: '#a67cf0', card: '#fff8fb' } },
  { id: 'dino', name: 'Dinosaur Valley', title: 'Explorer', guide: 'Rex', treasure: 'fossils', treasureOne: 'fossil', emoji: '🦖',
    palette: { main: '#4fb35f', deep: '#2f8a40', soft: '#e3f6df', ink: '#233a24', accent: '#f2a93b', card: '#fbfff7' } },
  { id: 'build', name: 'Construction Junction', title: 'Builder', guide: 'Dot', treasure: 'bolts', treasureOne: 'bolt', emoji: '🚧',
    palette: { main: '#f6a623', deep: '#c97d0b', soft: '#fff1d6', ink: '#3d2d12', accent: '#3a8ee6', card: '#fffbf2' } },
  { id: 'space', name: 'Outer Space', title: 'Astronaut', guide: 'Nova', treasure: 'stars', treasureOne: 'star', emoji: '🚀',
    palette: { main: '#6c5ce7', deep: '#4b3bc4', soft: '#e7e3ff', ink: '#1f1b47', accent: '#22c3c9', card: '#fafaff' } },
  { id: 'pirate', name: 'Pirate Cove', title: 'Captain', guide: 'Finn', treasure: 'gold coins', treasureOne: 'gold coin', emoji: '🏴‍☠️',
    palette: { main: '#1fa7b8', deep: '#127b88', soft: '#dcf6f8', ink: '#173238', accent: '#f2b33b', card: '#f8feff' } },
  { id: 'forest', name: 'Enchanted Forest', title: 'Friend', guide: 'Willow', treasure: 'acorns', treasureOne: 'acorn', emoji: '🌳',
    palette: { main: '#2fae7b', deep: '#1d7f57', soft: '#dff5ea', ink: '#1c3328', accent: '#e0a13a', card: '#f8fffb' } },
  { id: 'safari', name: 'Safari Island', title: 'Ranger', guide: 'Zuri', treasure: 'paw prints', treasureOne: 'paw print', emoji: '🦁',
    palette: { main: '#e8913a', deep: '#b9661a', soft: '#fdebd6', ink: '#3b2710', accent: '#3aa0d9', card: '#fffaf4' } },
];

export const worldById = (id: WorldId) => WORLDS.find(w => w.id === id) ?? WORLDS[0];
