import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/**
 * The shared computer players find work for a new citizen, and never move one: here, every city places them afresh as its
 *  player's turn starts, for what it needs now and by the tiles found or worked on since.
 */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
