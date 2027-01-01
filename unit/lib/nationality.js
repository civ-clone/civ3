"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attacksUnnoticed = exports.hidesNationality = void 0;
const City_1 = require("@civ-clone/core-city/City");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const unitTable_1 = require("../unitTable");
/** Whether nobody can tell whose `unit` is. */
const hidesNationality = (unit) => { var _a, _b, _c; return (_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('hiddenNationality')) !== null && _c !== void 0 ? _c : false; };
exports.hidesNationality = hidesNationality;
/**
 * Whether `unit` can attack who is on `tile` without a war, as nobody could say who began it: it is one that hides whose
 *  it is, or each of those there that its player can see does. An attack on a city is never overlooked.
 */
const attacksUnnoticed = (unit, tile, { cities, rules, units }) => {
    if (cities.getByTile(tile) instanceof City_1.default) {
        return false;
    }
    const others = units
        .getByTile(tile)
        .filter((other) => other.player() !== unit.player() &&
        (0, seen_1.isSeenBy)(other, unit.player(), rules));
    return (others.length > 0 &&
        ((0, exports.hidesNationality)(unit) || others.every(exports.hidesNationality)));
};
exports.attacksUnnoticed = attacksUnnoticed;
//# sourceMappingURL=nationality.js.map