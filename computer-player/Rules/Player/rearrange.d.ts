import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** A city with less food than this to spare looks for better tiles to work. */
export declare const HUNGRY = 2;
/**
 * The shared computer players find work for a new citizen, and never move one: here, a city that hardly grows places
 *  them all afresh, as better tiles have been found or made since.
 */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
