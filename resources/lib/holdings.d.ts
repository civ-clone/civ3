import { ResourceKind } from '../resourceTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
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
  unjoined: {
    x: number;
    y: number;
  }[];
  /** The turns on which a deposit of theirs ran out. */
  ranOut: number[];
};
/**
 * What `player` has of each luxury and strategic resource they know of, in the order the game lists them. Land that changes
 *  hands while a turn goes on may not count either way until the trade network is next worked out (`networkOf`).
 */
export declare const holdingsOf: (player: Player, game: Game) => Holding[];
export default holdingsOf;
