"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasRiver = void 0;
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TerrainFeatures_1 = require("../TerrainFeatures");
/** Whether a river runs over `tile`. */
const hasRiver = (tile, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance) => terrainFeatureRegistry
    .getByTerrain(tile.terrain())
    .some((feature) => feature instanceof TerrainFeatures_1.River);
exports.hasRiver = hasRiver;
exports.default = exports.hasRiver;
//# sourceMappingURL=river.js.map