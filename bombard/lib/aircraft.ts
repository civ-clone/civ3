import { Air, Naval } from '../../unit/Types';
import { CruiseMissile, TacticalNuclear } from '../../unit/Units';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';

/** How many times as far as it flies on a mission an aircraft flies to a new base. */
export const REBASES = 6;

/** Whether `unit` flies missions from a base. A Cruise Missile and a Tactical Nuke are driven to where they're fired from. */
export const isAircraft = (unit: Unit): boolean =>
  unit instanceof Air &&
  !(unit instanceof CruiseMissile || unit instanceof TacticalNuclear);

/** How far, in tiles, `unit` bombards: 0 for one that can't, or only in defence. */
export const bombardRange = (unit: Unit): number => {
  const entry = unitEntry(unit);

  return !entry?.bombard || entry.bombard.rate === 0
    ? 0
    : isAircraft(unit)
    ? entry.operationalRange ?? 0
    : entry.bombard.range;
};

/** Whether what `unit` fires counts as from a ship. */
export const isShip = (unit: Unit): boolean => unit instanceof Naval;
