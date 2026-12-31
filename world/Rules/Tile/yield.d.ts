import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
/** What a river adds to a tile's commerce, a shield to a Grassland's production, and a railroad to a worked tile. */
export declare const RIVER_COMMERCE = 1,
  BONUS_GRASSLAND_SHIELDS = 1,
  RAILROAD_BONUS = 1;
export declare const getRules: (
  tileImprovementRegistry?: TileImprovementRegistry,
  terrainFeatureRegistry?: TerrainFeatureRegistry
) => TileYield[];
export default getRules;
