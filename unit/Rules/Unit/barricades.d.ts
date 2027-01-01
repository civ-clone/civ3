import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/**
 * A Barricade ends the turn of a land unit that steps onto it, guarded or not, unless it is on its own player's land or that
 *  of somebody who lets it through. On nobody's land it is whoever's colony or structure is there, or else whose
 *  units are there already.
 */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'tileImprovements' | 'units'>
) => Moved[];
export default getRules;
