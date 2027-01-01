import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { Resource } from '@civ-clone/base-trade-network/TradeRoutes';
/** A deposit that ran out: of what, by its class's name, and on which turn. */
export type RanOut = {
  resource: string;
  turn: number;
};
/** The player whose what lies on `tile` is: whoever's land or colony it's in. */
export declare const keeperOf: (
  tile: Tile,
  game: Pick<Game, 'tileImprovements'>
) => Player | null;
/** Whether `player` can make out `resource`. */
export declare const knowsOf: (
  player: Player,
  resource: Resource,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
/** Every deposit of `player`'s that has run out while they knew of it, the earliest first. */
export declare const ranOutOf: (
  player: Player,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
) => RanOut[];
/** Keeps in mind, and in a save, that the `resource` on `tile` has run out, for whoever had it and knew of it. */
export declare const noteRanOut: (
  resource: Resource,
  tile: Tile,
  game: Pick<
    Game,
    'playerResearch' | 'strategyNotes' | 'tileImprovements' | 'turn'
  >
) => void;
