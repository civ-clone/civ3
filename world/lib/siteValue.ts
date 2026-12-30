import { Grassland, Plains, FloodPlain } from '../Terrains';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { Shield } from '../TerrainFeatures';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import civ1Distance from './civ1Distance';
import hasRiver from './river';
import { resourceEntry } from '../../resources/resourceTable';
import { terrainEntry } from '../terrainTable';

/** The terrains a civilization may start on. */
export const startTerrains: (typeof Terrain)[] = [
  Grassland,
  Plains,
  FloodPlain,
];

const isStartTerrain = (terrain: Terrain): boolean =>
  startTerrains.some((TerrainType) => terrain instanceof TerrainType);

type Amounts = { food: number; shields: number; commerce: number };

const worth = ({ food, shields, commerce }: Amounts): number =>
  food * 3 + shields * 2 + commerce;

/** What one tile is worth to a city: what it makes, and what irrigation or a mine would add, whichever is better. */
export const tileWorth = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance
): number => {
  const entry = terrainEntry(tile.terrain());

  if (entry === null) {
    return 0;
  }

  return terrainFeatureRegistry
    .getByTerrain(tile.terrain())
    .reduce(
      (total: number, feature: TerrainFeature): number =>
        total +
        (feature instanceof Shield ? 2 : 0) +
        worth(
          resourceEntry(feature) ?? { food: 0, shields: 0, commerce: 0 }
        ),
      worth(entry) + Math.max(entry.irrigation * 2, entry.mine)
    );
};

/**
 * What a tile is worth as a city's site, from 8 to 15 on a terrain a civilization may start on, and 0 elsewhere or on
 *  the two rows nearest either pole. The tiles a city there would work are counted, the nearest twice over and its own
 *  four times, with more for fresh water, without which a town stops growing at 6. The scale is the one the site search
 *  (`Rules/Player/pick-start-tile`) already asks for; the program's own isn't known.
 */
export const siteValue = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance
): number => {
  const height = tile.map().height();

  if (
    tile.y() < 2 ||
    tile.y() >= height - 2 ||
    !isStartTerrain(tile.terrain())
  ) {
    return 0;
  }

  const total = tile
    .getSurroundingArea(2)
    .entries()
    .filter((other: Tile): boolean => civ1Distance(tile, other) <= 2)
    .reduce(
      (total: number, other: Tile): number =>
        total +
        tileWorth(other, terrainFeatureRegistry) *
          (other === tile ? 4 : tile.isNeighbourOf(other) ? 2 : 1),
      hasRiver(tile, terrainFeatureRegistry) ? 24 : 0
    );

  return (
    Math.floor(
      Math.min(Math.max(Math.trunc((total - 120) / 8), 1), 15) / 2
    ) + 8
  );
};

export default siteValue;
