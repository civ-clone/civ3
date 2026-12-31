import Complete from '@civ-clone/core-science/Rules/Complete';
import { Game } from '@civ-clone/core-game';
import Started from '@civ-clone/core-science/Rules/Started';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Withheld from '@civ-clone/core-science/Rules/Withheld';
/** The fewest and most turns an advance takes. */
export declare const MINIMUM_TURNS = 4,
  MAXIMUM_TURNS = 50;
/**
 * An advance takes at least 4 turns, whatever is spent on it, and at most 50, as long as anything is. What is left over is
 *  lost, and so is what was spent on a subject dropped for another.
 */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'playerResearch'>
) => (Complete | Started | TurnStart | Withheld)[];
export default getRules;
