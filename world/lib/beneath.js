"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.beneathForest = exports.groundOf = exports.forestGround = void 0;
const Terrains_1 = require("../Terrains");
const PlantedForest_1 = require("../PlantedForest");
/** What a forest can stand on, the likeliest first. */
exports.forestGround = [Terrains_1.Plains, Terrains_1.Grassland, Terrains_1.Tundra];
/** The terrain of `forestGround` that `terrain` is, or `null`. */
const groundOf = (terrain) => { var _a; return (_a = exports.forestGround.find((Ground) => terrain instanceof Ground)) !== null && _a !== void 0 ? _a : null; };
exports.groundOf = groundOf;
/**
 * What is under the forest on `tile`: what it was planted on. One that was always there stands on Plains, as the manual
 *  has it, but on Tundra where that's all the open land next to it. The game's own maps say for each tile, and ours don't.
 */
const beneathForest = (tile, game) => {
    var _a;
    const planted = game.extension(PlantedForest_1.plantedForests).on(tile), around = tile
        .getNeighbours()
        .map((neighbour) => (0, exports.groundOf)(neighbour.terrain()))
        .filter((Ground) => Ground !== null);
    return ((_a = exports.forestGround.find(({ name }) => name === (planted === null || planted === void 0 ? void 0 : planted.terrain()))) !== null && _a !== void 0 ? _a : (around.length > 0 && around.every((Ground) => Ground === Terrains_1.Tundra)
        ? Terrains_1.Tundra
        : Terrains_1.Plains));
};
exports.beneathForest = beneathForest;
exports.default = exports.beneathForest;
//# sourceMappingURL=beneath.js.map