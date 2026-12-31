"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isShip = exports.bombardRange = exports.isAircraft = exports.REBASES = void 0;
const Types_1 = require("../../unit/Types");
const Units_1 = require("../../unit/Units");
const unitTable_1 = require("../../unit/unitTable");
/** How many times as far as it flies on a mission an aircraft flies to a new base. */
exports.REBASES = 6;
/** Whether `unit` flies missions from a base. A Cruise Missile and a Tactical Nuke are driven to where they're fired from. */
const isAircraft = (unit) => unit instanceof Types_1.Air &&
    !(unit instanceof Units_1.CruiseMissile || unit instanceof Units_1.TacticalNuclear);
exports.isAircraft = isAircraft;
/** How far, in tiles, `unit` bombards: 0 for one that can't, or only in defence. */
const bombardRange = (unit) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(unit);
    return !(entry === null || entry === void 0 ? void 0 : entry.bombard) || entry.bombard.rate === 0
        ? 0
        : (0, exports.isAircraft)(unit)
            ? (_a = entry.operationalRange) !== null && _a !== void 0 ? _a : 0
            : entry.bombard.range;
};
exports.bombardRange = bombardRange;
/** Whether what `unit` fires counts as from a ship. */
const isShip = (unit) => unit instanceof Types_1.Naval;
exports.isShip = isShip;
//# sourceMappingURL=aircraft.js.map