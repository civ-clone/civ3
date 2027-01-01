import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** `unit`, which couldn't defend itself, is about to be captured by `by`, or destroyed where `by` has no use for it. */
export declare class Taken extends Rule<[unit: Unit, by: Unit], void> {
}
export default Taken;
