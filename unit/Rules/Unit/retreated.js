"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("../../UnitImprovements");
const Attack_1 = require("@civ-clone/base-unit-action-attack/Attack");
/** One that got away isn't dug in any more, and sees what is around where it went. */
const getRules = ({ engine, unitImprovements, }) => [
    new Attack_1.Retreated('civ3-unit:unit/retreated/arrive', new Effect_1.default((unit, from, to, action) => {
        if (action.unit() !== unit) {
            unitImprovements
                .getByUnit(unit)
                .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
                .forEach((improvement) => unitImprovements.unregister(improvement));
            unit.setBusy();
            unit.applyVisibility();
        }
        engine.emit('unit:retreated', unit, from, to);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=retreated.js.map