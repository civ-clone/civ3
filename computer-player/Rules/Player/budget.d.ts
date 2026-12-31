import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** The most units one lets go in a turn. */
export declare const LET_GO = 2;
export declare const getRules: (game: Game) => (BuildWeight | TurnStart)[];
export default getRules;
