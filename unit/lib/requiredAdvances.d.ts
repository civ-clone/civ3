import Advance from '@civ-clone/core-science/Advance';
import Unit from '@civ-clone/core-unit/Unit';
/** The advance a city's player needs before it can build each unit. Units not listed need none. */
export declare const requiredAdvances: [typeof Unit, typeof Advance][];
/** The advance `UnitType` needs, or `null` when it needs none. */
export declare const requiredAdvanceFor: (
  UnitType: typeof Unit
) => typeof Advance | null;
export default requiredAdvances;
