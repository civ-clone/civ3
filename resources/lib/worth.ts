import { activeBuildings } from '../../city-improvement/lib/buildings';
import { buildingTable } from '../../city-improvement/buildingTable';
import { facesOf, luxuriesOf } from '../../city-happiness/lib/luxuries';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
import networkOf from './network';
import { resourceTable } from '../resourceTable';
import { smallWonderTable } from '../../wonder/smallWonderTable';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { unitTable } from '../../unit/unitTable';
import { wonderTable } from '../../wonder/wonderTable';

const needing = [
  ...unitTable,
  ...buildingTable,
  ...wonderTable,
  ...smallWonderTable,
  // What needs it within its own tiles has no use for any it's lent.
].filter((entry) => !('resourcesInRadius' in entry && entry.resourcesInRadius));

/** The cities a source of anything `player` was lent would reach: those joined to the capital. */
const reached = (game: Game, player: Player): City[] => {
  const network = networkOf(game),
    capital = network.capitalOf(player);

  return capital === null ? [] : [...network.groupOf(capital).cities];
};

const has = (game: Game, player: Player, resource: Lendable): boolean =>
  reached(game, player)
    .slice(0, 1)
    .some(
      (city) =>
        networkOf(game).sources(city, resource as typeof TerrainFeature) > 0
    );

/**
 * What a source of `resource` could be to `player` at its best, which is what it's lent for: for a luxury, a point for each
 *  citizen it would make happy, and for a strategic resource, one for each city. The same whether or not they have one
 *  already or can use it yet, or they'd have it for next to nothing, to lend their own to somebody else.
 */
export const valueTo = (
  game: Game,
  player: Player,
  resource: Lendable
): number => {
  const cities = reached(game, player);

  if (
    resourceTable.find((entry) => entry.resource === resource)?.kind !==
    'luxury'
  ) {
    return cities.length;
  }

  const more = has(game, player, resource) ? 0 : 1;

  return cities.reduce(
    (faces, city) =>
      faces +
      facesOf(
        luxuriesOf(city, game).length + more,
        activeBuildings(city, game).some(({ entry }) => entry.luxuryTrade)
      ),
    0
  );
};

/**
 * What a source of `resource` would do for `player` now: nothing where they have it already, or where it is a strategic
 *  resource and they don't know how to build anything that needs it.
 */
export const worthOf = (
  game: Game,
  player: Player,
  resource: Lendable
): number => {
  const research = game.playerResearch.getByPlayer(player),
    isLuxury =
      resourceTable.find((entry) => entry.resource === resource)?.kind ===
      'luxury';

  return has(game, player, resource) ||
    (!isLuxury &&
      !needing.some(
        ({ advance, resources }) =>
          resources?.includes(resource as typeof TerrainFeature) &&
          (advance === undefined || research.completed(advance))
      ))
    ? 0
    : valueTo(game, player, resource);
};

export default worthOf;
