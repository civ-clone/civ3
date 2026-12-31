"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOutOfDate = void 0;
const unitTable_1 = require("../../unit/unitTable");
const civilizationUnits_1 = require("../../unit/lib/civilizationUnits");
/** Whether `unit`'s player has learnt to make what it upgrades to, whether or not they have the resources for it. */
const isOutOfDate = (unit, { playerResearch }) => {
    var _a;
    const Next = (0, civilizationUnits_1.upgradeFor)(unit.sourceClass(), unit.player().civilization().constructor), advance = Next === null ? undefined : (_a = (0, unitTable_1.unitEntry)(Next)) === null || _a === void 0 ? void 0 : _a.advance;
    return (advance !== undefined &&
        playerResearch.getByPlayer(unit.player()).completed(advance));
};
exports.isOutOfDate = isOutOfDate;
exports.default = exports.isOutOfDate;
//# sourceMappingURL=outOfDate.js.map