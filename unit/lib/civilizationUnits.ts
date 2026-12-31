import { UnitEntry, unitEntry, unitTable } from '../unitTable';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Unit from '@civ-clone/core-unit/Unit';
import { Air } from '../Types';
import { Scout } from '../Units';
import { civilizationEntry } from '../../civilization/civilizationTable';

/**
 * Whether what `entry`'s unit is for isn't made yet: aircraft and missiles, which fly missions rather than move, and
 *  artillery, which only bombards. Nobody builds one until it is.
 */
export const isWaiting = ({ unit, attack, bombard }: UnitEntry): boolean =>
  Object.prototype.isPrototypeOf.call(Air, unit) ||
  (attack === 0 && bombard !== undefined);

/** Whether `civilization` may build `UnitType` at all: not another's own unit, nor one its own stands in for, nor
 *  a Scout, but for an Expansionist one. */
export const buildableBy = (
  UnitType: typeof Unit,
  civilization: typeof Civilization
): boolean => {
  const entry = unitEntry(UnitType);

  if (entry === null) {
    return true;
  }

  return (
    !entry.madeByWonder &&
    !isWaiting(entry) &&
    (entry.unit !== Scout ||
      civilizationEntry(civilization)?.traits.includes('expansionist') ===
        true) &&
    (entry.civilization === undefined || entry.civilization === civilization) &&
    !unitTable.some(
      (other: UnitEntry): boolean =>
        other.civilization === civilization &&
        (other.replaces?.includes(UnitType) ?? false)
    )
  );
};

/**
 * What `civilization` upgrades `UnitType` to. The table's chain runs through every civilization's own units, so each step
 *  that isn't this one's is passed over, and a unit its own stands in for is taken as that: Rome's Warriors become
 *  Legionaries. `null` at the chain's end.
 */
export const upgradeFor = (
  UnitType: typeof Unit,
  civilization: typeof Civilization
): typeof Unit | null => {
  const passed = new Set<typeof Unit>([UnitType]);
  let next = unitEntry(UnitType)?.upgradesTo;

  while (next !== undefined && !passed.has(next)) {
    const step = next;

    passed.add(step);

    if (buildableBy(step, civilization)) {
      return step;
    }

    const own = unitTable.find(
      (other: UnitEntry): boolean =>
        other.civilization === civilization &&
        !passed.has(other.unit) &&
        (other.replaces?.includes(step) ?? false)
    );

    if (own !== undefined) {
      return own.unit;
    }

    next = unitEntry(step)?.upgradesTo;
  }

  return null;
};
