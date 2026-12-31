import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** One that is dropped does no more that turn, and the Helicopter that took it, if one did, has room for one less. */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
