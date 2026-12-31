"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.advanceGrades = void 0;
const Advances_1 = require("../science/Advances");
const advanceTable_1 = require("../science/advanceTable");
const buildingTable_1 = require("../city-improvement/buildingTable");
const governmentTable_1 = require("../government/governmentTable");
const unitTable_1 = require("../unit/unitTable");
/** How many of `entries` need `advance`. */
const brings = (entries, advance) => entries.filter((entry) => entry.advance === advance).length;
exports.advanceGrades = advanceTable_1.advanceTable.map(({ advance, optional }) => {
    if (advance === Advances_1.FutureTechnology) {
        return [advance, 0, 0];
    }
    const units = brings(unitTable_1.unitTable.filter(({ civilization }) => civilization === undefined), advance), buildings = brings(buildingTable_1.buildingTable, advance);
    return [
        advance,
        // An advance nobody needs to leave its era waits.
        (optional ? 2 : 4) +
            Math.min(units, 2) +
            Math.min(buildings, 2) +
            2 * Math.min(brings(governmentTable_1.governmentTable, advance), 1),
        Math.sign(buildings - units),
    ];
});
exports.default = exports.advanceGrades;
//# sourceMappingURL=AdvanceGrades.js.map