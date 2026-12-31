import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { VictoryGame } from '../../lib/victory';
import callElection from '../../lib/callElection';
import askForVote from '../../lib/askForVote';

/** A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one. */
export const getRules = (game: VictoryGame): TurnStart[] => [
  new TurnStart(
    'civ3-game-end:player/turn-start/call-election',
    new Effect((player: Player): void => {
      callElection(player, game).catch(console.error);
    })
  ),
  new TurnStart(
    'civ3-game-end:player/turn-start/vote',
    new Effect((player: Player): void => {
      askForVote(player, game).catch(console.error);
    })
  ),
];

export default getRules;
