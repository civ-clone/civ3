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
 * What a random world is made of: Tundra at the poles too, as this game has no Glacier. Its rivers are laid once it's there
 *  (`lib/placeRivers`), as many as it has land for, whatever its size. The water is told apart then too, and some of the
 *  land changed (`lib/shapeWorld`).
 */
export const randomWorld: RandomWorld = {
  id: 'civ3-random',
  evenly: true,
  // The manual's 80, 70 and 60% ocean.
  land: [0.2, 0.3, 0.4],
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
