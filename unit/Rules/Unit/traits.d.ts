import { UnitEntry } from '../../unitTable';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
/** The prefix of every trait declaration's id: `civ3-unit:unit/trait/<Unit>/<Trait>`. */
export declare const TRAIT_RULE_PREFIX = "civ3-unit:unit/trait";
type Traits = Parameters<typeof unitTraits>[2][];
/** What `entry`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
export declare const traitsOf: (entry: UnitEntry) => Traits;
export declare const getRules: () => UnitTraits[];
export default getRules;
