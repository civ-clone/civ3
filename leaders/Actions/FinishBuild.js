"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinishBuild = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Yields_1 = require("../../world/Yields");
/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
class FinishBuild extends Action_1.default {
    constructor(from, to, unit, cityBuild, ruleRegistry) {
        super(from, to, unit, ruleRegistry);
        this._cityBuild = cityBuild;
    }
    // `Action.forUnit` would put the `RuleRegistry` where the `CityBuild` goes.
    forUnit(unit) {
        return new FinishBuild(this.from(), this.to(), unit, this._cityBuild, this.ruleRegistry());
    }
    perform() {
        this._cityBuild.add(new Yields_1.Production(this._cityBuild.remaining(), this.unit().constructor.name));
        this.unit().destroy();
    }
}
exports.FinishBuild = FinishBuild;
exports.default = FinishBuild;
//# sourceMappingURL=FinishBuild.js.map