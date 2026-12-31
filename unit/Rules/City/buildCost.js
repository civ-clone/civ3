"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const unitTable_1 = require("../../unitTable");
const getRules = () => unitTable_1.unitTable.flatMap(({ unit, cost }) => (0, BuildCost_1.buildCost)(unit, cost, 'civ3-unit:city/build-cost'));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=buildCost.js.map