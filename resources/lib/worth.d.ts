import Game from '@civ-clone/core-game/Game';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
/**
 * What a source of `resource` could be to `player` at its best, which is what it's lent for: for a luxury, a point for each
 *  citizen it would make happy, and for a strategic resource, one for each city. The same whether or not they have one
 *  already or can use it yet, or they'd have it for next to nothing, to lend their own to somebody else.
 */
export declare const valueTo: (
  game: Game,
  player: Player,
  resource: Lendable
) => number;
/**
 * What a source of `resource` would do for `player` now: nothing where they have it already, or where it is a strategic
 *  resource and they don't know how to build anything that needs it.
 */
export declare const worthOf: (
  game: Game,
  player: Player,
  resource: Lendable
) => number;
export default worthOf;
