import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { VictoryGame } from '../../lib/victory';
/**
 * A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one: not by those
 *  who play on once the game is won, whom no vote could elect.
 */
export declare const getRules: (
  game: VictoryGame & Pick<Game, 'gameResult'>
) => TurnStart[];
export default getRules;
