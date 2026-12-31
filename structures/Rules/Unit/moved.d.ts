import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/**
 * A Barricade stops the land units of whoever is at war with those whose land it is in, or whose colony it is on, whether
 *  or not anybody is there.
 */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
