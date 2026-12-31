import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
import World from '@civ-clone/core-world/World';
/** How many cities those that need many do in `world`: ten on a Standard one. */
export declare const citiesNeeded: (world: World | null) => number;
/**
 * What a small Wonder needs that no requirement says: that its player has none already, the cities some want, and the
 *  armies, as many as the entry says or one that has won a battle.
 */
export declare const getRules: (table: BuildingEntry[], game: Game) => Build[];
export default getRules;
