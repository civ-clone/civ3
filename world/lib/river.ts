import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { River } from '../TerrainFeatures';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';

/** Whether a river runs over `tile`. */
export const hasRiver = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance
): boolean =>
  terrainFeatureRegistry
    .getByTerrain(tile.terrain())
    .some((feature: TerrainFeature): boolean => feature instanceof River);

export default hasRiver;
