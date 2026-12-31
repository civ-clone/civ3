"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitGold = exports.unitUpkeep = void 0;
const governmentOf_1 = require("../../government/lib/governmentOf");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../difficulty/isHuman");
const level_1 = require("../../difficulty/level");
const size_1 = require("../../city/lib/size");
const nationOf_1 = require("../../unit/lib/nationOf");
const unitTable_1 = require("../../unit/unitTable");
/** Whether a unit is ever paid for: not one captured, nor one a Wonder made, nor a great leader, nor an add-on's, which the rules don't list. */
const isKept = (unit, game) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return entry !== null && !entry.neverBuilt && !(0, nationOf_1.isForeign)(unit, game);
};
/**
 * What `player`'s units cost a turn. The government keeps some for nothing, by how many towns, cities and metropolises
 *  there are, and a level some more for the computer players. A player without a city pays nothing.
 */
const unitUpkeep = (player, game) => {
    const { cities, cityGrowth, clients, difficulty, playerGovernments, units } = game, { allUnitsFree, freeUnits, unitCost } = (0, governmentOf_1.default)(player, {
        playerGovernments,
    }), own = cities.getByPlayer(player).filter((city) => !city.destroyed());
    if (allUnitsFree || own.length === 0 || (0, isBarbarian_1.default)(player)) {
        return { each: 0, free: Infinity, paidFor: [] };
    }
    const { freeUnits: extra, freeUnitsPerCity } = (0, level_1.levelNumbers)(difficulty);
    return {
        each: unitCost,
        free: own.reduce((total, city) => total + freeUnits[(0, size_1.sizeClass)(cityGrowth.getByCity(city).size())], 0) +
            ((0, isHuman_1.default)(player, clients) ? 0 : extra + freeUnitsPerCity * own.length),
        paidFor: units.getByPlayer(player).filter((unit) => isKept(unit, game)),
    };
};
exports.unitUpkeep = unitUpkeep;
/** The gold that comes to. */
const unitGold = ({ each, free, paidFor }) => Math.max(0, paidFor.length - free) * each;
exports.unitGold = unitGold;
exports.default = exports.unitUpkeep;
//# sourceMappingURL=unitUpkeep.js.map