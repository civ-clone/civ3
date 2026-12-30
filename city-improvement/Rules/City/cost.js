"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.upkeep = void 0;
const buildings_1 = require("../../lib/buildings");
const Yields_1 = require("../../Yields");
const maintenance_1 = require("@civ-clone/base-city-improvement-rules/lib/maintenance");
const wonderTable_1 = require("../../../wonder/wonderTable");
const paysTradeUpkeep = wonderTable_1.wonderTable.filter((entry) => entry.paysTradeUpkeep);
/** Whether a Wonder of `player`'s pays for `entry`: Smith's, for the buildings that suit the Commercial. */
const isPaidFor = (entry, player, game) => {
    var _a;
    return ((_a = entry.traits) !== null && _a !== void 0 ? _a : []).includes('commercial') &&
        paysTradeUpkeep.some((wonder) => (0, buildings_1.playerHas)(player, wonder, game) !== null);
};
/** What `Building` costs `player` a turn to keep. */
const upkeep = (Building, player, game) => {
    var _a;
    const entry = (0, buildings_1.buildingEntry)(Building);
    return entry === null || isPaidFor(entry, player, game)
        ? 0
        : (_a = entry.upkeep) !== null && _a !== void 0 ? _a : 0;
};
exports.upkeep = upkeep;
const getRules = (table, game) => (0, maintenance_1.maintenanceRules)(table
    .filter(({ upkeep = 0 }) => upkeep > 0)
    .map(({ building }) => [
    building,
    Yields_1.CityImprovementMaintenanceGold,
    (city) => (0, exports.upkeep)(building, city.player(), game),
]), { cityImprovementRegistry: game.cityImprovements }, { idPrefix: 'civ3-city-improvement' });
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map