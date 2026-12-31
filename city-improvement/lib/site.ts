import City from '@civ-clone/core-city/City';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { hasFreshWater } from '../../world/lib/freshWater';
import hasRiver from '../../world/lib/river';

/** Whether `city` is where a building needs it to be. */
export const isAtSite = (
  city: City,
  site: 'coast' | 'river' | 'water',
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean => {
  const tile = city.tile();

  switch (site) {
    case 'coast':
      return tile.isCoast();
    case 'river':
      return [tile, ...tile.getNeighbours()].some((near) =>
        hasRiver(near, terrainFeatureRegistry)
      );
    case 'water':
      return tile.isCoast() || hasFreshWater(tile, terrainFeatureRegistry);
  }
};

export default isAtSite;
