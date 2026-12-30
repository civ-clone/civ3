import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/**
 * Which units a city may build, besides what each needs (`Requirements`): ships only on the coast, its civilization's own
 *  units in place of those they stand in for, and none that it could build the replacement for. That last goes all the
 *  way up: Warriors go once either Swordsmen or what those become can be built, but stay for a city with no iron.
 */
export declare const getRules: (game: Game) => Build[];
export default getRules;
