"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const partTable_1 = require("../../partTable");
const getRules = () => (0, BuildCost_1.buildCosts)(partTable_1.default.map(({ part, cost }) => [
    part,
    cost,
]), 'civ3-spaceship:city/build-cost');
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-cost.js.map