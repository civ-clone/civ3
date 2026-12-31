import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
/** How far, in tiles, the Sea reaches beyond the Coast. */
export declare const SEA_WIDTH = 2;
/** The share of the world's Mountains that are Volcanoes. The rules file doesn't give one, so this is a guess. */
export declare const VOLCANO_SHARE = 0.06;
/**
 * Tells a world's water apart, as a generator makes only Ocean: the Coast beside the land, the Sea for `SEA_WIDTH` tiles
 *  beyond it, and the Ocean past that. A lake is all Coast.
 */
export declare const shapeWater: (world: World) => void;
/** Turns a few Mountains into Volcanoes, and the Desert a river crosses into Flood Plain, keeping the river. */
export declare const shapeLand: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
