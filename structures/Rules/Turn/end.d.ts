import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/**
 * A structure is lost once another civilization's borders have reached it, or once whoever had it is out of the game. An
 *  Airfield goes to that civilization instead, if it knows Flight, with nothing of its old owner's left there.
 */
export declare const getRules: (game: Game) => End[];
export default getRules;
