import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How much a city wants Barracks for each unit there to re-arm, and at the most: about as much as a Temple. */
export declare const REARM = 2;
export declare const REARM_MOST = 6;
/** How many of the units in `city` its player could make better ones of, had it Barracks, with the gold they can spare. */
export declare const toRearm: (city: City, game: Game) => number;
/**
 * A computer player with gold to spare builds Barracks where those who hold a city are out of date, as nobody upgrades a
 *  unit without. A person's city that chooses for itself doesn't: what they do with their gold is up to them.
 */
export declare const getRules: (game: Game) => BuildPriority[];
export default getRules;
