import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { colonyOn } from '../../colonies/lib/colonies';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { Resource } from '@civ-clone/base-trade-network/TradeRoutes';
import { resourceTable } from '../resourceTable';

/** A deposit that ran out: of what, by its class's name, and on which turn. */
export type RanOut = { resource: string; turn: number };

const keyFor = (player: Player): string =>
  generateKey('civ3-resources:ran-out', player);

/** The player whose what lies on `tile` is: whoever's land or colony it's in. */
export const keeperOf = (
  tile: Tile,
  game: Pick<Game, 'tileImprovements'>
): Player | null => holderOf(tile) ?? colonyOn(tile, game)?.player() ?? null;

/** Whether `player` can make out `resource`. */
export const knowsOf = (
  player: Player,
  resource: Resource,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean => {
  const revealedBy = resourceTable.find(
    (entry) => entry.resource === resource
  )?.revealedBy;

  return (
    revealedBy === undefined ||
    playerResearch.getByPlayer(player).completed(revealedBy)
  );
};

/** Every deposit of `player`'s that has run out while they knew of it, the earliest first. */
export const ranOutOf = (
  player: Player,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
): RanOut[] => strategyNotes.getByKey<RanOut[]>(keyFor(player))?.value() ?? [];

/** Keeps in mind, and in a save, that the `resource` on `tile` has run out, for whoever had it and knew of it. */
export const noteRanOut = (
  resource: Resource,
  tile: Tile,
  game: Pick<
    Game,
    'playerResearch' | 'strategyNotes' | 'tileImprovements' | 'turn'
  >
): void => {
  const player = keeperOf(tile, game);

  if (player === null || !knowsOf(player, resource, game)) {
    return;
  }

  game.strategyNotes.replace(
    new StrategyNote<RanOut[]>(keyFor(player), [
      ...ranOutOf(player, game),
      { resource: resource.name, turn: game.turn.value() },
    ])
  );
};
