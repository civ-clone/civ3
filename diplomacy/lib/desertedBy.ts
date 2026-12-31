import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { alliancesAgainst } from '@civ-clone/base-deal-term-alliance-against/allies';
import { helpedAgainst } from './protection';
import { protects } from '@civ-clone/base-deal-term-mutual-protection/protectors';

/**
 * Whom `player` would break an agreement with by making peace with `enemy`: each it is allied with against them, and each
 *  it was called on to help against them, under a pact that still runs.
 */
export const desertedBy = (
  game: Game,
  player: Player,
  enemy: Player
): Player[] => [
  ...new Set([
    ...alliancesAgainst(game, player, enemy).map(
      (agreement) => agreement.players().find((one) => one !== player)!
    ),
    ...helpedAgainst(game, player, enemy).filter((helped) =>
      protects(game, player, helped)
    ),
  ]),
];

export default desertedBy;
