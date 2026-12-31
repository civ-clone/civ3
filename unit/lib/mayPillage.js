"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayPillage = exports.isScout = void 0;
const Units_1 = require("../Units");
const Types_1 = require("../Types");
const unitTable_1 = require("../unitTable");
/** Whether `unit` is of a kind that explores, and neither fights nor works. */
const isScout = (unit) => unit instanceof Units_1.Scout || unit instanceof Units_1.Explorer;
exports.isScout = isScout;
/** Whether `unit` is of a kind that pillages: what attacks on land, but for guns against aircraft, and whoever explores. */
const mayPillage = (unit) => {
    var _a, _b;
    return unit instanceof Units_1.ArmyUnit ||
        (0, exports.isScout)(unit) ||
        (unit instanceof Types_1.Land &&
            ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.attack) !== null && _b !== void 0 ? _b : unit.attack().value()) > 0 &&
            !(unit instanceof Units_1.Flak || unit instanceof Units_1.MobileSam));
};
exports.mayPillage = mayPillage;
exports.default = exports.mayPillage;
//# sourceMappingURL=mayPillage.js.map