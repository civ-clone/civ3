import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Each turn, wars wear on, or wear off, and one that a Democracy has had enough of brings it down. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
