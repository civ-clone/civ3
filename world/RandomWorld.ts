import {
  Desert,
  Forest,
  Grassland,
  Hills,
  Jungle,
  Mountains,
  Ocean,
  Plains,
  Swamp,
  Tundra,
} from './Terrains';
import { RandomWorld } from '@civ-clone/base-random-world/RandomWorldGenerator';

/**
 * What a random world is made of: Tundra for the original's Glacier, as this game has none. Its rivers are laid once it's there
 *  (`lib/placeRivers`), as many as it has land for, whatever its size. The water is told apart then too, and some of the
 *  land changed (`lib/shapeWorld`).
 */
export const randomWorld: RandomWorld = {
  id: 'civ3-random',
  evenly: true,
  // The manual's 80, 70 and 60% ocean.
  land: [0.2, 0.3, 0.4],
  // All of it would be land that can be walked and settled, from one continent to the next.
  poles: false,
  rivers: false,
  youngIsRough: true,
  terrainTypes: [
    Desert,
    Plains,
    Grassland,
    Forest,
    Hills,
    Mountains,
    Tundra,
    Tundra,
    Swamp,
    Jungle,
    Ocean,
  ],
};

export default randomWorld;
