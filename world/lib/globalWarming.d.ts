import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
/** The polluted tiles it takes for each of a turn's chances, and what each chance is. */
export declare const TILES_PER_CHANCE = 10,
  CHANCE = 0.1;
/** What each terrain drops to. A Forest or Jungle leaves what lies under it, which is Grassland here. */
export declare const warmedTo: [typeof Terrain, typeof Terrain][];
/** What `terrain` drops to, or `null` where it stays as it is. */
export declare const warmed: (terrain: Terrain) => typeof Terrain | null;
/** Whether one of `tile`'s neighbours is water: a Marsh only drops into the sea beside it. */
export declare const canWarm: (tile: Tile) => boolean;
/** The chance that the world warms this turn, with `polluted` tiles in it. */
export declare const warmingChance: (polluted: number) => number;
/** The sun in the status window: none while the world can't warm, then one of four stages. */
export declare const sunStage: (polluted: number) => number | null;
