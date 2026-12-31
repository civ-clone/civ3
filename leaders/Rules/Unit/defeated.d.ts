import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/**
 * An elite land unit's win over another civilization's sometimes makes a military leader, while its player has no other.
 *  Whether it is elite is asked before the win promotes it.
 */
export declare const getRules: (game: Game) => (Defeated | Destroyed)[];
export default getRules;
