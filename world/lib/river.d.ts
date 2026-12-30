import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** Whether a river runs over `tile`. */
export declare const hasRiver: (
  tile: Tile,
  terrainFeatureRegistry?: TerrainFeatureRegistry
) => boolean;
export default hasRiver;
