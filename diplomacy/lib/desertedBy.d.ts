import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/**
 * Whom `player` would break an agreement with by making peace with `enemy`: each it is allied with against them, and each
 *  it was called on to help against them, under a pact that still runs.
 */
export declare const desertedBy: (
  game: Game,
  player: Player,
  enemy: Player
) => Player[];
export default desertedBy;
