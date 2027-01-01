import { borrowedBy, lentBy } from '@civ-clone/base-deal-term-resource/lending';
import { RanOut, keeperOf, ranOutOf } from './ranOut';
import { ResourceKind, resourceTable } from '../resourceTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import currentWorld from '../../world/lib/currentWorld';
import { knownResources } from '../../colonies/lib/colonies';
import knowsOf from './knowsOf';
import networkOf from './network';

/** What a player has of a luxury or a strategic resource. */
export type Holding = {
  /** Its class's name. */
  resource: string;
  kind: ResourceKind;
  /** How many sources their capital has: those joined to it, less what's lent, with what's borrowed. */
  held: number;
  lent: number;
  borrowed: number;
  /** Where else they have it, in their land or a colony, with nothing joining it to their capital. */
  unjoined: { x: number; y: number }[];
  /** The turns on which a deposit of theirs ran out. */
  ranOut: number[];
};

/**
 * What `player` has of each luxury and strategic resource they know of, in the order the game lists them. Land that changes
 *  hands while a turn goes on may not count either way until the trade network is next worked out (`networkOf`).
 */
export const holdingsOf = (player: Player, game: Game): Holding[] => {
  const network = networkOf(game),
    capital = network.capitalOf(player),
    gone: RanOut[] = ranOutOf(player, game),
    unjoined = new Map<unknown, { x: number; y: number }[]>();

  currentWorld(game.landMasses)
    ?.entries()
    .filter((tile) => keeperOf(tile, game) === player)
    .forEach((tile) => {
      const here = knownResources(player, tile, game);

      if (here.length === 0 || network.reaches(player, tile)) {
        return;
      }

      here.forEach(({ resource }) =>
        unjoined.set(resource, [
          ...(unjoined.get(resource) ?? []),
          { x: tile.x(), y: tile.y() },
        ])
      );
    });

  return resourceTable
    .filter(
      ({ kind, resource }) =>
        kind !== 'bonus' && knowsOf(player, resource, game)
    )
    .map(({ kind, resource }) => ({
      resource: resource.name,
      kind,
      held: capital === null ? 0 : network.sources(capital, resource),
      lent: lentBy(game, player, resource),
      borrowed: borrowedBy(game, player, resource),
      unjoined: unjoined.get(resource) ?? [],
      ranOut: gone
        .filter((entry) => entry.resource === resource.name)
        .map(({ turn }) => turn),
    }));
};

export default holdingsOf;
