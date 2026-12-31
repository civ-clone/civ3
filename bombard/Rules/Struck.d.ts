import Rule from '@civ-clone/core-rule/Rule';
import { Target } from '../lib/targets';
import Unit from '@civ-clone/core-unit/Unit';
/** What a unit has just hit from afar. */
export declare class Struck extends Rule<[Unit, Target[]], void> {
}
export default Struck;
