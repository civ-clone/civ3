import Advance from '@civ-clone/core-science/Advance';
import Unit from '@civ-clone/core-unit/Unit';
import { unitTable } from '../unitTable';

/** The advance a city's player needs before it can build each unit. Units not listed need none. */
export const requiredAdvances: [typeof Unit, typeof Advance][] =
  unitTable.flatMap(({ unit, advance }): [typeof Unit, typeof Advance][] =>
    advance === undefined ? [] : [[unit, advance]]
  );

/** The advance `UnitType` needs, or `null` when it needs none. */
export const requiredAdvanceFor = (
  UnitType: typeof Unit
): typeof Advance | null =>
  requiredAdvances.find(([Type]) => Type === UnitType)?.[1] ?? null;

export default requiredAdvances;
