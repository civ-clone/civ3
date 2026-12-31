import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
/** What is based at an Airfield is lost with it. */
export declare const getRules: (
  game: Pick<Game, 'cities' | 'units'>
) => (Pillaged | Removed)[];
export default getRules;
