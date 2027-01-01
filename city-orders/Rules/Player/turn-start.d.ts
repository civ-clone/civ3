import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Each turn, those spent, drafted and won over are a turn nearer to being forgotten. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
