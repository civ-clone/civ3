"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.populationCost = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Hold_1 = require("@civ-clone/core-city-build/Rules/Hold");
const RuleIds_1 = require("../../RuleIds");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const unitTable_1 = require("../../unitTable");
/** How many citizens `item` takes from the city that builds it. */
const populationCost = (item) => {
    var _a, _b;
    return typeof item === 'function' && Object.prototype.isPrototypeOf.call(Unit_1.default, item)
        ? (_b = (_a = (0, unitTable_1.unitEntry)(item)) === null || _a === void 0 ? void 0 : _a.population) !== null && _b !== void 0 ? _b : 0
        : 0;
};
exports.populationCost = populationCost;
/** A city waits to complete Settlers or Workers until it would have a citizen left. */
const getRules = ({ cityGrowth }) => [
    new Hold_1.default(RuleIds_1.POPULATION_HOLD_RULE, new Criterion_1.default((cityBuild, item) => {
        const citizens = (0, exports.populationCost)(item);
        return (citizens > 0 &&
            cityGrowth.getByCity(cityBuild.city()).size() <= citizens);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=hold.js.map