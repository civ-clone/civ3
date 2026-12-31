"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasWater = void 0;
const Advances_1 = require("../../science/Advances");
const TileImprovements_1 = require("../TileImprovements");
const freshWater_1 = require("./freshWater");
/**
 * Whether `player` has the water to irrigate `tile` with: fresh water on it or beside it, irrigation beside it, or
 *  Electricity, which needs neither.
 */
const hasWater = (tile, player, { cities, playerResearch, terrainFeatures, tileImprovements, }) => playerResearch.getByPlayer(player).completed(Advances_1.Electricity) ||
    (0, freshWater_1.default)(tile, terrainFeatures) ||
    tile
        .getAdjacent()
        .some((beside) => cities.getByTile(beside) === null &&
        tileImprovements
            .getByTile(beside)
            .some((improvement) => improvement instanceof TileImprovements_1.Irrigation));
exports.hasWater = hasWater;
exports.default = exports.hasWater;
//# sourceMappingURL=hasWater.js.map