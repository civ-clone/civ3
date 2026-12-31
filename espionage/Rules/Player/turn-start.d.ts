import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Each turn, some who caught a spy being planted stop looking out for the next. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
