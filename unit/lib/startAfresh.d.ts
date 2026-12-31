import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** Where a rule that takes the place of `unit/transferred/start-afresh` runs: before `unit/transferred/emit` tells a client. */
export declare const START_AFRESH_PRIORITY = 1500;
/**
 * `unit`, which has just changed sides, arrives as a new unit would: not fortified, with no moves until its new owner's
 *  turn, and with no promotions unless `keepVeteran`.
 */
export declare const startAfresh: (
  unit: Unit,
  keepVeteran?: boolean,
  unitImprovementRegistry?: UnitImprovementRegistry,
  ruleRegistry?: RuleRegistry
) => void;
export default startAfresh;
