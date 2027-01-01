import { ResourceEntry, resourceTable } from '../../resources/resourceTable';
import { Grassland } from '../Terrains';
import { Shield } from '../TerrainFeatures';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { isResource } from '@civ-clone/base-terrain-feature/lib/isResource';
import { worldSizeOf } from './worldSize';

/** The share of Grassland that makes a shield. The rules file doesn't give one, so this is a guess. */
export const BONUS_GRASSLAND_SHARE = 0.3;

/** How many of a luxury a world has for each civilization, and how many of them lie together: guesses too. */
export const LUXURIES_PER_CIVILIZATION = 1,
  LUXURY_CLUSTER = 3;

/** How many tiles there are for each of a bonus resource's deposits, among those it can lie on: a guess too. */
export const TILES_PER_BONUS = 32;

/** How close together two resources may lie: never on neighbouring tiles, unless a luxury's own cluster. */
const isClear = (
  tile: Tile,
  taken: Set<Tile>,
  withNeighbours: boolean
): boolean =>
  !taken.has(tile) &&
  (!withNeighbours ||
    !tile.getNeighbours().some((other: Tile): boolean => taken.has(other)));

/**
 * Lays a world's resources and its Grassland's shields: each strategic resource as many times as the rules file has for
 *  the number of civilizations the world's size is meant for, each luxury in clusters, so one part of the world has
 *  more than it needs and another none, and each bonus by how much land there is for it.
 */
export const placeResources = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void => {
  const taken = new Set<Tile>(),
    { civilizations } = worldSizeOf(world),
    tiles = world.entries(),
    random = <T>(from: T[]): T =>
      from[Math.floor(randomNumberGenerator() * from.length)],
    place = (Resource: typeof TerrainFeature, tile: Tile): void => {
      taken.add(tile);
      terrainFeatureRegistry.register(new Resource(tile.terrain()));
      tile.clearYieldCache(null);
    };

  // A generator or a scenario may have laid some already.
  tiles.forEach((tile: Tile): void => {
    if (
      terrainFeatureRegistry
        .getByTerrain(tile.terrain())
        .some((feature: TerrainFeature): boolean => isResource(feature))
    ) {
      taken.add(tile);
    }
  });

  resourceTable.forEach(
    ({ resource, kind, perHundredPlayers, terrains }: ResourceEntry): void => {
      const lies = (tile: Tile): boolean =>
          terrains.some((TerrainType) => tile.terrain() instanceof TerrainType),
        sites = tiles.filter(lies),
        count =
          kind === 'strategic'
            ? Math.max(
                1,
                Math.round((civilizations * (perHundredPlayers ?? 100)) / 100)
              )
            : kind === 'luxury'
            ? Math.max(2, Math.round(civilizations * LUXURIES_PER_CIVILIZATION))
            : Math.round(sites.length / TILES_PER_BONUS);
      let left = count;

      // Every world has each strategic resource, even one with no room left where it lies: nobody could build what
      //  needs it. Ours.
      if (
        kind === 'strategic' &&
        !sites.some((tile) => isClear(tile, taken, false))
      ) {
        const land = tiles.filter(
          (tile) => tile.isLand() && isClear(tile, taken, false)
        );

        if (land.length > 0) {
          place(resource, random(land));
        }
      }

      // Twice over, as a crowded map may have no tile away from every other resource.
      [true, false].forEach((withNeighbours): void => {
        let open = sites.filter((tile) => isClear(tile, taken, withNeighbours));

        while (left > 0 && open.length > 0) {
          const site = random(open);

          place(resource, site);
          left--;

          if (kind === 'luxury') {
            site
              .getSurroundingArea(2)
              .entries()
              .filter((tile: Tile) => lies(tile) && isClear(tile, taken, false))
              .slice(0, Math.min(left, LUXURY_CLUSTER - 1))
              .forEach((tile: Tile): void => {
                place(resource, tile);
                left--;
              });
          }

          open = open.filter((tile) => isClear(tile, taken, withNeighbours));
        }
      });
    }
  );

  tiles.forEach((tile: Tile): void => {
    if (
      tile.terrain() instanceof Grassland &&
      !taken.has(tile) &&
      randomNumberGenerator() < BONUS_GRASSLAND_SHARE
    ) {
      terrainFeatureRegistry.register(new Shield(tile.terrain()));
      tile.clearYieldCache(null);
    }
  });
};

export default placeResources;
