import { VictoryGame, standingOn } from './victory';
import Vote, { votes } from '../Vote';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import Player from '@civ-clone/core-player/Player';
import isHuman from '../../difficulty/isHuman';

declare global {
  interface ChoiceMetaDataMap {
    'united-nations.vote': Player | null;
  }
}

/**
 * Asks a person who doesn't stand themself whom they vote for, or nobody, on a turn the United Nations do. They have
 *  until the turn is over, and vote for nobody if they don't say.
 */
export const askForVote = async (
  voter: Player,
  game: VictoryGame
): Promise<void> => {
  const turn = game.turn.value(),
    standing = standingOn(turn, game),
    [client] = game.clients.getBy('player', voter);

  if (
    client === undefined ||
    !isHuman(voter, game.clients) ||
    standing.length === 0 ||
    standing.includes(voter)
  ) {
    return;
  }

  const candidate = await client.chooseFromList(
      new ChoiceMeta<'united-nations.vote'>(
        [...standing, null],
        'united-nations.vote'
      )
    ),
    cast = game.extension(votes);

  // Too late: that election is over, and there may be a vote in the next.
  if (game.turn.value() !== turn) {
    return;
  }

  cast.unregister(...cast.entries().filter((vote) => vote.voter() === voter));

  if (candidate !== null) {
    cast.register(new Vote(voter, candidate, turn));
  }
};

export default askForVote;
