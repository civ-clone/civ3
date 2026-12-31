import { VictoryGame } from './victory';
import Player from '@civ-clone/core-player/Player';
declare global {
  interface ChoiceMetaDataMap {
    'united-nations.vote': Player | null;
  }
}
/**
 * Asks a person who doesn't stand themself whom they vote for, or nobody, on a turn the United Nations do. They have
 *  until the turn is over, and vote for nobody if they don't say.
 */
export declare const askForVote: (
  voter: Player,
  turn: number,
  game: VictoryGame
) => Promise<void>;
export default askForVote;
