import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** How often each unit has fired in defence of its tile this turn. */
export declare const freeShots: import('@civ-clone/base-unit-orders/countedEachTurn').CountedEachTurn;
/**
 * Before a battle, one of those with guns on `defender`'s tile, besides it, fires on `attacker`: once a turn each, and
 *  never at the last hit point. Returns how many hit points it takes.
 */
export declare const freeShot: (
  attacker: Unit,
  defender: Unit,
  game: Game
) => number;
export default freeShot;
