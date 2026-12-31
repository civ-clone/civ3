import Action from '@civ-clone/core-player/Rules/Action';
import { Game } from '@civ-clone/core-game';
/** The cities that can hurry with citizens now, those that can draft one, and those that can be left or razed. */
export declare const getRules: (game: Game) => Action[];
export default getRules;
