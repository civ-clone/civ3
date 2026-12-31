"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startAfresh = exports.START_AFRESH_PRIORITY = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitImprovements_1 = require("../UnitImprovements");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
/** Where a rule that takes the place of `unit/transferred/start-afresh` runs: before `unit/transferred/emit` tells a client. */
exports.START_AFRESH_PRIORITY = 1500;
/**
 * `unit`, which has just changed sides, arrives as a new unit would: not fortified, with no moves until its new owner's
 *  turn, and with no promotions unless `keepVeteran`.
 */
const startAfresh = (unit, keepVeteran = false, unitImprovementRegistry = UnitImprovementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => {
    unitImprovementRegistry
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
        .forEach((improvement) => unitImprovementRegistry.unregister(improvement));
    // Every promotion goes, so whatever a game keeps with them (experience) can follow (core-unit-promotion's
    //  `PromotionsRevoked`); `keepVeteran` keeps them all.
    (0, promotions_1.revokePromotions)(unit, keepVeteran ? 'none' : 'all', {
        ruleRegistry,
        unitImprovementRegistry,
    });
    unit.setBusy();
    unit.moves().set(0);
    unit.applyVisibility();
};
exports.startAfresh = startAfresh;
exports.default = exports.startAfresh;
//# sourceMappingURL=startAfresh.js.map