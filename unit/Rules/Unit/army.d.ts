import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
/** What an army has beyond the moves of its slowest member. */
export declare const ARMY_MOVES = 1;
export declare const getRules: (
  game: Game
) => (Defeated | Destroyed | UnitYield)[];
export default getRules;
