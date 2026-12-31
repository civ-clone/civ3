import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import { Game } from '@civ-clone/core-game';
import { Action } from '@civ-clone/core-unit/Rules/Action';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
type UnitType = typeof Unit;
/** Gold for each shield the new unit costs more than the old. */
export declare const UPGRADE_GOLD_PER_SHIELD = 3;
/** What it costs to make a `From` a `To`, in gold: never less than nothing, and half of it rounded down. */
export declare const upgradeGold: (
  From: UnitType,
  To: UnitType,
  halved?: boolean
) => number;
/**
 * Upgrading a unit for gold, in one of its player's cities with a building that trains its kind (Barracks, or a Harbour
 *  or an Airport): to the last unit of its line that the city could build, so with the resources that takes, passing over
 *  any that it couldn't. An elite unit starts again as a veteran, having new weapons to learn.
 */
export declare const getRules: (
  game: Game
) => (
  | Action
  | BuyUpgrade
  | CanUpgradeHere
  | UpgradeCost
  | UpgradeTarget
  | Upgraded
)[];
export default getRules;
