"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormArmy = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Units_1 = require("../../unit/Units");
/** A military leader becomes an army, with nobody in it yet, of the city they are in. */
class FormArmy extends Action_1.default {
    constructor(from, to, unit, city, ruleRegistry) {
        super(from, to, unit, ruleRegistry);
        this._city = city;
    }
    // `Action.forUnit` would put the `RuleRegistry` where the `City` goes.
    forUnit(unit) {
        return new FormArmy(this.from(), this.to(), unit, this._city, this.ruleRegistry());
    }
    perform() {
        const leader = this.unit();
        new Units_1.ArmyUnit(this._city, leader.player(), leader.tile(), this.ruleRegistry());
        leader.destroy();
    }
}
exports.FormArmy = FormArmy;
exports.default = FormArmy;
//# sourceMappingURL=FormArmy.js.map