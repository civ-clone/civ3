import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/**
 * A mobilised civilization starts no building, Wonder or part of a spaceship but the military ones, nor Wealth: they are
 *  all buildings in the original. What is under way may be finished.
 */
export declare const getRules: (game: Pick<Game, 'extension'>) => Build[];
export default getRules;
