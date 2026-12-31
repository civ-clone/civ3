"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.siteValue = exports.tileWorth = exports.startTerrains = void 0;
const Terrains_1 = require("../Terrains");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TerrainFeatures_1 = require("../TerrainFeatures");
const civ1Distance_1 = require("./civ1Distance");
const river_1 = require("./river");
const resourceTable_1 = require("../../resources/resourceTable");
const terrainTable_1 = require("../terrainTable");
/** The terrains a civilization may start on. */
exports.startTerrains = [
    Terrains_1.Grassland,
    Terrains_1.Plains,
    Terrains_1.FloodPlain,
];
const isStartTerrain = (terrain) => exports.startTerrains.some((TerrainType) => terrain instanceof TerrainType);
const worth = ({ food, shields, commerce }) => food * 3 + shields * 2 + commerce;
/** What one tile is worth to a city: what it makes, and what irrigation or a mine would add, whichever is better. */
const tileWorth = (tile, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance) => {
    const entry = (0, terrainTable_1.terrainEntry)(tile.terrain());
    if (entry === null) {
        return 0;
    }
    return terrainFeatureRegistry
        .getByTerrain(tile.terrain())
        .reduce((total, feature) => {
        var _a;
        return total +
            (feature instanceof TerrainFeatures_1.Shield ? 2 : 0) +
            worth((_a = (0, resourceTable_1.resourceEntry)(feature)) !== null && _a !== void 0 ? _a : { food: 0, shields: 0, commerce: 0 });
    }, worth(entry) + Math.max(entry.irrigation * 2, entry.mine));
};
exports.tileWorth = tileWorth;
/**
 * What a tile is worth as a city's site, from 8 to 15 on a terrain a civilization may start on, and 0 elsewhere or on
 *  the two rows nearest either pole. The tiles a city there would work are counted, the nearest twice over and its own
 *  four times, with more for fresh water, without which a town stops growing at 6. The scale is the one the site search
 *  (`Rules/Player/pick-start-tile`) already asks for; the program's own isn't known.
 */
const siteValue = (tile, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance) => {
    const height = tile.map().height();
    if (tile.y() < 2 ||
        tile.y() >= height - 2 ||
        !isStartTerrain(tile.terrain())) {
        return 0;
    }
    const total = tile
        .getSurroundingArea(2)
        .entries()
        .filter((other) => (0, civ1Distance_1.default)(tile, other) <= 2)
        .reduce((total, other) => total +
        (0, exports.tileWorth)(other, terrainFeatureRegistry) *
            (other === tile ? 4 : tile.isNeighbourOf(other) ? 2 : 1), (0, river_1.default)(tile, terrainFeatureRegistry) ? 24 : 0);
    return (Math.floor(Math.min(Math.max(Math.trunc((total - 120) / 8), 1), 15) / 2) + 8);
};
exports.siteValue = siteValue;
exports.default = exports.siteValue;
//# sourceMappingURL=siteValue.js.map