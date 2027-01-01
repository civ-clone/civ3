"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isFightingUnit = exports.isMilitaryBuilding = void 0;
const Units_1 = require("../../unit/Units");
const buildings_1 = require("../../city-improvement/lib/buildings");
const unitTable_1 = require("../../unit/unitTable");
/** Whether a mobilised civilization may build `Building`: one that suits the Militaristic. */
const isMilitaryBuilding = (Building) => { var _a, _b, _c; return (_c = (_b = (_a = (0, buildings_1.buildingEntry)(Building)) === null || _a === void 0 ? void 0 : _a.traits) === null || _b === void 0 ? void 0 : _b.includes('militaristic')) !== null && _c !== void 0 ? _c : false; };
exports.isMilitaryBuilding = isMilitaryBuilding;
/** Whether `Item` is a unit that fights, rather than one that works, explores or only carries others. */
const isFightingUnit = (Item) => {
    const entry = (0, unitTable_1.unitEntry)(Item);
    return (entry !== null &&
        (entry.attack > 0 || entry.defence > 0 || entry.bombard !== undefined) &&
        (entry.carries === undefined ||
            // These carry aircraft and missiles.
            entry.unit === Units_1.Carrier ||
            entry.unit === Units_1.NuclearSubmarine));
};
exports.isFightingUnit = isFightingUnit;
//# sourceMappingURL=military.js.map