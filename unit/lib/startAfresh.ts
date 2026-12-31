import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { Fortified } from '../UnitImprovements';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';
import { revokePromotions } from '@civ-clone/core-unit-promotion/promotions';

/** Where a rule that takes the place of `unit/transferred/start-afresh` runs: before `unit/transferred/emit` tells a client. */
export const START_AFRESH_PRIORITY = 1500;

/**
 * `unit`, which has just changed sides, arrives as a new unit would: not fortified, with no moves until its new owner's
 *  turn, and with no promotions unless `keepVeteran`.
 */
export const startAfresh = (
  unit: Unit,
  keepVeteran: boolean = false,
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): void => {
  unitImprovementRegistry
    .getByUnit(unit)
    .filter(
      (improvement: UnitImprovement): boolean =>
        improvement instanceof Fortified
    )
    .forEach((improvement: UnitImprovement): void =>
      unitImprovementRegistry.unregister(improvement)
    );

  // Every promotion goes, so whatever a game keeps with them (experience) can follow (core-unit-promotion's
  //  `PromotionsRevoked`); `keepVeteran` keeps them all.
  revokePromotions(unit, keepVeteran ? 'none' : 'all', {
    ruleRegistry,
    unitImprovementRegistry,
  });

  unit.setBusy();
  unit.moves().set(0);
  unit.applyVisibility();
};

export default startAfresh;
