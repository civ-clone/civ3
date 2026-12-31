"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sleep = exports.restow = exports.isLandUnitAtSea = void 0;
const Sleep_1 = require("@civ-clone/base-unit-action-sleep/Sleep");
const Types_1 = require("../Types");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const traits_1 = require("@civ-clone/core-unit/traits");
const isLandUnitAtSea = (unit, tile = unit.tile()) => (0, traits_1.isA)(unit, Types_1.Land) && !tile.isLand();
exports.isLandUnitAtSea = isLandUnitAtSea;
const restow = (unit) => {
    unit.setActive(false);
    unit.setBusy(new Stowed_1.default());
};
exports.restow = restow;
class Sleep extends Sleep_1.default {
    perform() {
        this.unit().moves().set(0);
        (0, exports.restow)(this.unit());
    }
}
exports.Sleep = Sleep;
exports.default = Sleep;
//# sourceMappingURL=sleepAboard.js.map