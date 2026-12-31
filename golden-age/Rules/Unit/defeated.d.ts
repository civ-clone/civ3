import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
/** A civilization's own unit's first win over another civilization starts its golden age. */
export declare const getRules: (game: Game) => Defeated[];
export default getRules;
