import {
  Coast,
  Desert,
  Forest,
  Grassland,
  Jungle,
  Plains,
  Swamp,
} from '../Terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';

// Nobody has found the program's own sum, so these numbers are a simple stand-in: the more of the world is polluted, the
//  likelier each turn that one of its tiles drops a step.

/** The polluted tiles it takes for each of a turn's chances, and what each chance is. */
export const TILES_PER_CHANCE = 10,
  CHANCE = 0.1;

/** What each terrain drops to. A Jungle leaves the Grassland under it, and a Forest what is under it
 *  (`beneathForest`), whatever is said here. */
export const warmedTo: [typeof Terrain, typeof Terrain][] = [
  [Forest, Grassland],
  [Jungle, Grassland],
  [Grassland, Plains],
  [Plains, Desert],
  [Swamp, Coast],
];

/** What `terrain` drops to, or `null` where it stays as it is. */
export const warmed = (terrain: Terrain): typeof Terrain | null =>
  warmedTo.find(([From]) => terrain instanceof From)?.[1] ?? null;

/** Whether `tile` can drop a step. A Marsh only drops into the sea beside it, and not from under those `standing` on it. */
export const canWarm = (
  tile: Tile,
  standing: (tile: Tile) => boolean = () => false
): boolean =>
  warmed(tile.terrain()) !== null &&
  (!(tile.terrain() instanceof Swamp) ||
    (!standing(tile) &&
      tile.getNeighbours().some((other: Tile): boolean => other.isWater())));

/** The chance that the world warms this turn, with `polluted` tiles in it. */
export const warmingChance = (polluted: number): number =>
  1 - (1 - CHANCE) ** Math.floor(polluted / TILES_PER_CHANCE);

/** The sun in the status window: none while the world can't warm, then one of four stages. */
export const sunStage = (polluted: number): number | null => {
  const chances = Math.floor(polluted / TILES_PER_CHANCE);

  return chances === 0 ? null : Math.min(chances, 4) - 1;
};
