"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const Description_1 = require("@civ-clone/core-rule/Description");
const describedRule_1 = require("../../lib/describedRule");
const describedUnit_1 = require("../../lib/describedUnit");
const unitTable_1 = require("../../unitTable");
/** What each unit costs, with what it can do beyond its numbers (`describedUnit`). */
const getRules = () => unitTable_1.unitTable.flatMap((entry) => {
    const effects = (0, describedUnit_1.default)(entry);
    return (0, BuildCost_1.buildCost)(entry.unit, entry.cost, 'civ3-unit:city/build-cost').map((rule, index) => index === 0 && effects.length > 0
        ? (0, describedRule_1.default)(rule, new Description_1.default(...effects))
        : rule);
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=buildCost.js.map