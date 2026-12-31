import { Game } from '@civ-clone/core-game';
import Spend from '@civ-clone/core-treasury/Rules/Spend';
/** What each shield still missing costs, and how many times that while there are none in the box. */
export declare const GOLD_A_SHIELD = 4;
export declare const EMPTY_BOX = 2;
/**
 * Hurrying what a city builds with gold, under a government that does so: a unit or a building, never a Wonder of either
 *  kind or a part of the spaceship, and never in a city in disorder or one where anybody resists.
 */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'pendingEffects' | 'playerGovernments'>
) => Spend[];
export default getRules;
