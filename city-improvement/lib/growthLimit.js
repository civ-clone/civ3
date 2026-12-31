"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.growthLimit = exports.growthLimits = void 0;
const size_1 = require("../../city/lib/size");
const buildings_1 = require("./buildings");
const buildingTable_1 = require("../buildingTable");
const freshWater_1 = require("../../world/lib/freshWater");
/** The sizes a city is held at, and the building that lets it grow past each. */
exports.growthLimits = [size_1.TOWN, size_1.CITY].map((size) => ({
    size,
    needs: buildingTable_1.buildingTable.find(({ growsPast }) => growsPast === size).building,
}));
/**
 * What keeps a city from growing: a town needs fresh water or an Aqueduct to become a city, and a city a Hospital (or
 *  Shakespeare's Theatre) to become a metropolis. `null` while nothing does.
 */
const growthLimit = (cityGrowth, game) => {
    var _a;
    const size = cityGrowth.size(), reached = exports.growthLimits.filter((limit) => size >= limit.size);
    if (reached.length === 0) {
        return null;
    }
    const city = cityGrowth.city(), past = (0, buildings_1.activeBuildings)(city, game).map(({ entry }) => entry.growsPast);
    return ((_a = reached.find((limit) => !past.includes(limit.size) &&
        !(limit.size === size_1.TOWN &&
            (0, freshWater_1.hasFreshWater)(city.tile(), game.terrainFeatures)))) !== null && _a !== void 0 ? _a : null);
};
exports.growthLimit = growthLimit;
exports.default = exports.growthLimit;
//# sourceMappingURL=growthLimit.js.map