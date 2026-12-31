import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** How often, in each turn of disorder, a building is destroyed. */
export declare const RIOT_ODDS: number;
/**
 * How many turns running one city's disorder lasts before it brings a Democracy down. The original says only that it
 *  does if it lasts, so the number is ours.
 */
export declare const DEMOCRACY_FALLS_AFTER = 3;
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
