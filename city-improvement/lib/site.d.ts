import City from '@civ-clone/core-city/City';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
/** Whether `city` is where a building needs it to be. */
export declare const isAtSite: (
  city: City,
  site: 'coast' | 'river' | 'water',
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
export default isAtSite;
