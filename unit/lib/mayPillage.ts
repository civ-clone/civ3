import { ArmyUnit, Explorer, Flak, MobileSam, Scout } from '../Units';
import { Land } from '../Types';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../unitTable';

/** Whether `unit` is of a kind that explores, and neither fights nor works. */
export const isScout = (unit: Unit): boolean =>
  unit instanceof Scout || unit instanceof Explorer;

/** Whether `unit` is of a kind that pillages: what attacks on land, but for guns against aircraft, and whoever explores. */
export const mayPillage = (unit: Unit): boolean =>
  unit instanceof ArmyUnit ||
  isScout(unit) ||
  (unit instanceof Land &&
    (unitEntry(unit)?.attack ?? unit.attack().value()) > 0 &&
    !(unit instanceof Flak || unit instanceof MobileSam));

export default mayPillage;
