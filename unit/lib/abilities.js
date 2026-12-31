"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasAbility = void 0;
const unitTable_1 = require("../unitTable");
const ArmyMembers_1 = require("../ArmyMembers");
const Units_1 = require("../Units");
/**
 * Whether `unit` can do `ability`. An army can do what armies do, and what every one of its members can; only wheels are
 *  as much trouble to it under one of them as under all.
 */
const hasAbility = (unit, ability, game) => {
    var _a, _b, _c, _d;
    if ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes(ability)) {
        return true;
    }
    if (!(unit instanceof Units_1.ArmyUnit)) {
        return false;
    }
    const able = ((_d = (_c = game.extension(ArmyMembers_1.armyMembers).getByArmy(unit)) === null || _c === void 0 ? void 0 : _c.entries()) !== null && _d !== void 0 ? _d : []).map(({ entry }) => { var _a, _b; return (_b = (_a = entry.abilities) === null || _a === void 0 ? void 0 : _a.includes(ability)) !== null && _b !== void 0 ? _b : false; });
    return ability === 'wheeled'
        ? able.includes(true)
        : able.length > 0 && !able.includes(false);
};
exports.hasAbility = hasAbility;
exports.default = exports.hasAbility;
//# sourceMappingURL=abilities.js.map