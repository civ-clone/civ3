import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/** A mobilised civilization starts no building or Wonder but the military ones. What is under way may be finished. */
export declare const getRules: (game: Pick<Game, 'extension'>) => Build[];
export default getRules;
