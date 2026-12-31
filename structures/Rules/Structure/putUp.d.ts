import { Game } from '@civ-clone/core-game';
import PutUp from '../PutUp';
/** An Outpost shows its player the land about it. */
export declare const getRules: (game: Pick<Game, "playerWorlds">) => PutUp[];
export default getRules;
