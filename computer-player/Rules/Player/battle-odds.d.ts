import BattleOdds from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import { Game } from '@civ-clone/core-game';
/**
 * How a computer player sees a battle: the odds this game's rounds give, whatever moves the attacker has left. The shared ones are
 *  Civilization II's, and go by a firepower that nothing has here, so they'd be none at all.
 */
export declare const getRules: (
  game: Pick<Game, 'interactions'>
) => BattleOdds[];
export default getRules;
