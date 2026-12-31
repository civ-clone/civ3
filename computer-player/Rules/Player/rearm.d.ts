import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How much a city with units to re-arm wants Barracks: as much as a Temple, and the most the shared computer players let
 *  Barracks count for, however many there are. */
export declare const REARM = 1.5;
/** Whether `city` has a unit its player could make a better one of, had it Barracks, with the gold they can spare. */
export declare const mayRearm: (city: City, game: Game) => boolean;
/**
 * A computer player with gold to spare builds Barracks where those who hold a city are out of date, as nobody upgrades a
 *  unit without. A person's city that chooses for itself doesn't: what they do with their gold is up to them.
 */
export declare const getRules: (game: Game) => BuildPriority[];
export default getRules;
