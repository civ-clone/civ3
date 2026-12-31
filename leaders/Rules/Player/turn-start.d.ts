import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Each turn an age of science is a turn nearer its end. */
export declare const getRules: (game: Pick<Game, "extension">) => TurnStart[];
export default getRules;
