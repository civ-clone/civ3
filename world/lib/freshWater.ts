import Tile from '@civ-clone/core-world/Tile';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import hasRiver from './river';
import waterBodyHasAtLeast from '@civ-clone/base-barbarians/lib/waterBody';

/** The fewest tiles of water that make a sea, whose water is salt: any less is a lake. */
export const SEA_TILES = 21;

/** Whether `tile` is water in a lake. */
export const isLake = (tile: Tile): boolean =>
  tile.isWater() && !waterBodyHasAtLeast(tile, SEA_TILES);

/** Whether `tile` has fresh water: a river over it, or over or in a tile beside it, or a lake there. */
export const hasFreshWater = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  hasRiver(tile, terrainFeatureRegistry) || tile.getNeighbours().some(isLake);

export default hasFreshWater;
