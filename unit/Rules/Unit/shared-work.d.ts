import SharedWork from '@civ-clone/core-unit/Rules/SharedWork';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import { Game } from '@civ-clone/core-game';
import WorkRate from '@civ-clone/core-unit/Rules/WorkRate';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
/** What a worker does that takes it turns, by the busy rule of each. */
export declare const sharedJobs: (typeof Busy)[];
/**
 * A player's workers doing the same job on a tile do it together, and are all done at once: "two Workers work twice as
 *  rapidly as one, and three can accomplish a task in one-third the standard time" (the manual). What's done stays with
 *  whoever is still at it.
 */
export declare const getRules: (
  game: Game
) => (SharedJob | SharedWork | WorkRate)[];
export default getRules;
