import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { VictoryGame } from '../../lib/victory';
import callElection from '../../lib/callElection';
import askForVote from '../../lib/askForVote';

/**
 * A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one: not by those
 *  who play on once the game is won, whom no vote could elect.
 */
export const getRules = (
  game: VictoryGame & Pick<Game, 'gameResult'>
): TurnStart[] => [
  new TurnStart(
    'civ3-game-end:player/turn-start/call-election',
    new Criterion((): boolean => game.gameResult.get() === null),
    new Effect((player: Player): void => {
      callElection(player, game).catch(console.error);
    })
  ),
  new TurnStart(
    'civ3-game-end:player/turn-start/vote',
    new Criterion((): boolean => game.gameResult.get() === null),
    new Effect((player: Player): void => {
      askForVote(player, game).catch(console.error);
    })
  ),
];

export default getRules;
