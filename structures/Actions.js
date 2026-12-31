"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildRadarTower = exports.BuildOutpost = exports.BuildAirfield = exports.BuildStructure = void 0;
const Structures_1 = require("./Structures");
const Action_1 = require("@civ-clone/core-unit/Action");
/** Workers put up a structure where they stand, and are used up. */
class BuildStructure extends Action_1.default {
    perform() {
        const workers = this.unit(), Type = this.structure();
        new Type(this.from(), workers.player(), this.ruleRegistry());
        workers.destroy();
    }
}
exports.BuildStructure = BuildStructure;
class BuildAirfield extends BuildStructure {
    structure() {
        return Structures_1.Airfield;
    }
}
exports.BuildAirfield = BuildAirfield;
class BuildOutpost extends BuildStructure {
    structure() {
        return Structures_1.Outpost;
    }
}
exports.BuildOutpost = BuildOutpost;
class BuildRadarTower extends BuildStructure {
    structure() {
        return Structures_1.RadarTower;
    }
}
exports.BuildRadarTower = BuildRadarTower;
//# sourceMappingURL=Actions.js.map