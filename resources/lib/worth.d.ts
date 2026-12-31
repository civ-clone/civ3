import Game from '@civ-clone/core-game/Game';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
/**
 * What a source of `resource` would do for `player`, who has none: for a luxury, a point for each citizen it would make
 *  happy; for a strategic resource, one for each city that could build with it, if they know how to build anything that
 *  needs it. Nothing where they have it already. The cities are those joined to the capital, as any it was lent would be.
 */
export declare const worthOf: (
  game: Game,
  player: Player,
  resource: Lendable
) => number;
export default worthOf;
