import Game from '@civ-clone/core-game/Game';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';

/**
 * Whether the two have ever signed a peace, to end a war, rather than only had the one that civilizations meet in: that
 *  one is their first. (Two that first met at war, by a pact kept, had none, so the one that ends it isn't told apart.)
 */
export const haveSignedPeace = (
  { interactions }: Pick<Game, 'interactions'>,
  one: Player,
  two: Player
): boolean =>
  interactions
    .getByPlayers(one, two)
    .filter((interaction) => interaction instanceof Peace).length > 1;

export default haveSignedPeace;
