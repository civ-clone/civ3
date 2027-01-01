import { Land } from '../../unit/Types';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';

/** Whether `unit` is a gun, which can't fight for itself. */
export const isGun = (unit: Unit): boolean =>
  unit instanceof Land &&
  (unitEntry(unit)?.jobs?.includes('artillery') ?? false);
