"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.isLostOnCapture = exports.CAPTURED_LOSSES_RULE = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CityImprovements_1 = require("../../CityImprovements");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const buildings_1 = require("../../lib/buildings");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
exports.CAPTURED_LOSSES_RULE = 'civ3-city-improvement:city/captured/lose-improvements';
/** Whether `building` is lost as its city changes hands: the Palace, small Wonders and whatever makes culture. */
const isLostOnCapture = (building) => {
    var _a, _b;
    return !(building instanceof Wonder_1.default) &&
        (building instanceof CityImprovements_1.Palace ||
            building instanceof SmallWonders_1.SmallWonder ||
            ((_b = (_a = (0, buildings_1.buildingEntry)(building.constructor)) === null || _a === void 0 ? void 0 : _a.culture) !== null && _b !== void 0 ? _b : 0) > 0);
};
exports.isLostOnCapture = isLostOnCapture;
const getRules = (cityImprovementRegistry) => [
    new Captured_1.default(exports.CAPTURED_LOSSES_RULE, new Effect_1.default((city) => 
    // Its Palace is the old owner's capital, told once core-city says whose loss it was.
    (0, capitalChanged_1.whileCapturing)(city, () => cityImprovementRegistry
        .getByCity(city)
        .filter(exports.isLostOnCapture)
        .forEach((building) => building.destroy())))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map