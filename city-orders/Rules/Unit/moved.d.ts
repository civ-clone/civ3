import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** A unit disbanded in a city adds what its order says to what the city builds. */
export declare const getRules: (
  game: Pick<Game, 'cities' | 'cityBuilds'>
) => Moved[];
export default getRules;
