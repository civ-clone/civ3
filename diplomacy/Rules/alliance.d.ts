import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import DealRuns from '@civ-clone/core-deal/Rules/DealRuns';
import Dependencies from '../lib/Dependencies';
import Game from '@civ-clone/core-game/Game';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
/**
 * A military alliance against somebody: whichever of the two isn't at war with them yet goes to war as it is signed, and
 *  whoever makes peace with them while it runs has broken it.
 */
export declare const getRules: (
  game: Game,
  dependencies: Dependencies
) => (Created | DealRuns | MayNegotiate | TermAvailable)[];
export default getRules;
