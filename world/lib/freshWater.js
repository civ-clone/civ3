"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasFreshWater = exports.isLake = exports.SEA_TILES = void 0;
const river_1 = require("./river");
const waterBody_1 = require("@civ-clone/base-barbarians/lib/waterBody");
/** The fewest tiles of water that make a sea, whose water is salt: any less is a lake. */
exports.SEA_TILES = 21;
/** Whether `tile` is water in a lake. */
const isLake = (tile) => tile.isWater() && !(0, waterBody_1.default)(tile, exports.SEA_TILES);
exports.isLake = isLake;
/** Whether `tile` has fresh water: a river over it, or over or in a tile beside it, or a lake there. */
const hasFreshWater = (tile, terrainFeatureRegistry) => (0, river_1.default)(tile, terrainFeatureRegistry) || tile.getNeighbours().some(exports.isLake);
exports.hasFreshWater = hasFreshWater;
exports.default = exports.hasFreshWater;
//# sourceMappingURL=freshWater.js.map