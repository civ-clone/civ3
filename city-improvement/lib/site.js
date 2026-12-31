"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAtSite = void 0;
const freshWater_1 = require("../../world/lib/freshWater");
const river_1 = require("../../world/lib/river");
/** Whether `city` is where a building needs it to be. */
const isAtSite = (city, site, terrainFeatureRegistry) => {
    const tile = city.tile();
    switch (site) {
        case 'coast':
            return tile.isCoast();
        case 'river':
            return [tile, ...tile.getNeighbours()].some((near) => (0, river_1.default)(near, terrainFeatureRegistry));
        case 'water':
            return tile.isCoast() || (0, freshWater_1.hasFreshWater)(tile, terrainFeatureRegistry);
    }
};
exports.isAtSite = isAtSite;
exports.default = exports.isAtSite;
//# sourceMappingURL=site.js.map