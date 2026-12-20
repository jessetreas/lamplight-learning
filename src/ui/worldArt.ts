// Pictures for each world, bundled with the app.
import type { WorldId } from '../core/worlds';
import { worldById } from '../core/worlds';
import { activeChild, useProfiles } from '../core/profile';

const HOME: Record<WorldId, any> = {
  kingdom: require('../../assets/worlds/home-kingdom.jpg'),
  dino: require('../../assets/worlds/home-dino.jpg'),
  build: require('../../assets/worlds/home-build.jpg'),
  space: require('../../assets/worlds/home-space.jpg'),
  pirate: require('../../assets/worlds/home-pirate.jpg'),
  forest: require('../../assets/worlds/home-forest.jpg'),
  safari: require('../../assets/worlds/home-safari.jpg'),
};
const PLAY: Record<WorldId, any> = {
  kingdom: require('../../assets/worlds/play-kingdom.jpg'),
  dino: require('../../assets/worlds/play-dino.jpg'),
  build: require('../../assets/worlds/play-build.jpg'),
  space: require('../../assets/worlds/play-space.jpg'),
  pirate: require('../../assets/worlds/play-pirate.jpg'),
  forest: require('../../assets/worlds/play-forest.jpg'),
  safari: require('../../assets/worlds/play-safari.jpg'),
};
const GUIDE: Record<WorldId, any> = {
  kingdom: require('../../assets/worlds/guide-kingdom.png'),
  dino: require('../../assets/worlds/guide-dino.png'),
  build: require('../../assets/worlds/guide-build.png'),
  space: require('../../assets/worlds/guide-space.png'),
  pirate: require('../../assets/worlds/guide-pirate.png'),
  forest: require('../../assets/worlds/guide-forest.png'),
  safari: require('../../assets/worlds/guide-safari.png'),
};
/** Guide pictures are 720 tall; their width varies. */
export const GUIDE_ASPECT: Record<WorldId, number> = { kingdom: 0.46, dino: 0.73, build: 0.53, space: 0.55, pirate: 0.5, forest: 0.68, safari: 0.71 };

export const art = (id: WorldId) => ({ home: HOME[id], play: PLAY[id], guide: GUIDE[id] });

/** The current child's world, its colors and pictures. Re-renders when the child or world changes. */
export function useWorld() {
  const { child } = useProfiles();
  const w = worldById(child?.world ?? 'kingdom');
  return { world: w, p: w.palette, art: art(w.id), child };
}
export const currentWorld = () => worldById(activeChild()?.world ?? 'kingdom');
