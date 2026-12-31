import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { VictoryGame } from '../../lib/victory';
import askForVote from '../../lib/askForVote';

/** A person is asked for their vote as their turn starts. */
export const getRules = (
  game: Pick<Game, 'turn'> & VictoryGame
): TurnStart[] => [
  new TurnStart(
    'civ3-game-end:player/turn-start/vote',
    new Effect((player: Player): void => {
      void askForVote(player, game.turn.value(), game);
    })
  ),
];

export default getRules;
