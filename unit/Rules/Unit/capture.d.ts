import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Unopposed } from '@civ-clone/base-unit-action-attack/Attack';
/**
 * Whoever attacks units that can't defend themselves walks in among them and has them: Workers and guns that its player
 *  can use, and Settlers as Workers. They stay what they were, so they work half as fast and cost nothing to keep.
 */
export declare const getRules: (
  game: Game
) => (Captured | Destroyed | Moved | Unopposed)[];
export default getRules;
