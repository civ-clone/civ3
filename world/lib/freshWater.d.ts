import Tile from '@civ-clone/core-world/Tile';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
/** The fewest tiles of water that make a sea, whose water is salt: any less is a lake. */
export declare const SEA_TILES = 21;
/** Whether `tile` is water in a lake. */
export declare const isLake: (tile: Tile) => boolean;
/** Whether `tile` has fresh water: a river over it, or over or in a tile beside it, or a lake there. */
export declare const hasFreshWater: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
export default hasFreshWater;
