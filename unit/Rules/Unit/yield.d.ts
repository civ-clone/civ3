import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import { BaseYield } from '@civ-clone/core-unit/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
/** What a Seafaring civilization's ships have besides. */
export declare const SEAFARING_MOVES = 1;
/** How far, in tiles, a land unit sees from higher ground, as one with radar does from anywhere. */
export declare const SIGHT_FROM_HEIGHTS = 2;
/**
 * Each unit's attack, defence, movement and visibility before any modifier, as the unit table has them.
 */
export declare const baseStats: [
  typeof Unit,
  (number | undefined)?,
  (number | undefined)?,
  (number | undefined)?,
  (number | undefined)?
][];
export declare const getRules: (
  transportRegistry?: TransportRegistry
) => (UnitYield | BaseYield)[];
export default getRules;
