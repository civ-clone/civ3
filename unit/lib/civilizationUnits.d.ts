import { UnitEntry } from '../unitTable';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether what `entry`'s unit is for isn't made yet: aircraft and missiles, which fly missions rather than move, and
 *  artillery, which only bombards. Nobody builds one until it is.
 */
export declare const isWaiting: ({
  unit,
  attack,
  bombard,
}: UnitEntry) => boolean;
/** Whether `civilization` may build `UnitType` at all: not another's own unit, nor one its own stands in for, nor
 *  a Scout, but for an Expansionist one. */
export declare const buildableBy: (
  UnitType: typeof Unit,
  civilization: typeof Civilization
) => boolean;
/**
 * What `civilization` upgrades `UnitType` to. The table's chain runs through every civilization's own units, so each step
 *  that isn't this one's is passed over, and a unit its own stands in for is taken as that: Rome's Warriors become
 *  Legionaries. `null` at the chain's end.
 */
export declare const upgradeFor: (
  UnitType: typeof Unit,
  civilization: typeof Civilization
) => typeof Unit | null;
