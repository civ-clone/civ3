import Action from '@civ-clone/core-player/Rules/Action';
import { Game } from '@civ-clone/core-game';
/** Everybody a player has somebody to send against. What they can do there, and for how much, is asked for as it's wanted. */
export declare const getRules: (game: Game) => Action[];
export default getRules;
