import { VictoryGame } from '../../lib/victory';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
export declare const getRules: (
  game: Pick<Game, 'engine' | 'gameResult' | 'rules' | 'year'> & VictoryGame
) => End[];
export default getRules;
