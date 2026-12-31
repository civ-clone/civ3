import { Railroad, Road } from '../../world/TileImprovements';
import { ResourceEntry, resourceTable } from '../../resources/resourceTable';
import { colonyOn } from '../../colonies/lib/colonies';
import { Game } from '@civ-clone/core-game';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { isResource } from '@civ-clone/base-terrain-feature/lib/isResource';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

type DepositsGame = Pick<
  Game,
  'cities' | 'rng' | 'terrainFeatures' | 'tileImprovements'
>;

const mortal = resourceTable.filter(({ runsOutIn }) => runsOutIn !== undefined);

/** Whether somebody uses what is on `tile`: it is in their land or their colony, with a road or a city on it. */
const isUsed = (
  tile: Tile,
  { cities, tileImprovements }: DepositsGame
): boolean =>
  (holderOf(tile) !== null || colonyOn(tile, { tileImprovements }) !== null) &&
  (cities.getByTile(tile) !== null ||
    tileImprovements
      .getByTile(tile)
      .some(
        (improvement) =>
          improvement instanceof Road || improvement instanceof Railroad
      ));

const resourcesOn = (tile: Tile, game: DepositsGame): TerrainFeature[] =>
  game.terrainFeatures.getByTerrain(tile.terrain()).filter(isResource);

/**
 * Each deposit in use may run out, one time in as many as the table says, and then turns up somewhere else that it could
 *  lie. Returns each that moved, and where to: nowhere, when there is no such tile left.
 */
export const depleteDeposits = (
  world: World,
  game: DepositsGame
): [entry: ResourceEntry, from: Tile, to: Tile | null][] => {
  const moved: [ResourceEntry, Tile, Tile | null][] = [];

  world.entries().forEach((tile: Tile): void =>
    resourcesOn(tile, game).forEach((deposit): void => {
      const entry = mortal.find(({ resource }) => deposit instanceof resource);

      if (
        entry === undefined ||
        !isUsed(tile, game) ||
        game.rng() >= 1 / entry.runsOutIn!
      ) {
        return;
      }

      const sites = world
          .entries()
          .filter(
            (site) =>
              site !== tile &&
              entry.terrains.some(
                (TerrainType) => site.terrain() instanceof TerrainType
              ) &&
              game.cities.getByTile(site) === null &&
              resourcesOn(site, game).length === 0
          ),
        to = sites[Math.floor(game.rng() * sites.length)] ?? null;

      game.terrainFeatures.unregister(deposit);
      tile.clearYieldCache(null);

      if (to !== null) {
        game.terrainFeatures.register(new entry.resource(to.terrain()));
        to.clearYieldCache(null);
      }

      moved.push([entry, tile, to]);
    })
  );

  return moved;
};

export default depleteDeposits;
