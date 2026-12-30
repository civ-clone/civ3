"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shapeLand = exports.shapeWater = exports.VOLCANO_SHARE = exports.SEA_WIDTH = void 0;
const Terrains_1 = require("../Terrains");
const river_1 = require("./river");
/** How far, in tiles, the Sea reaches beyond the Coast. */
exports.SEA_WIDTH = 2;
/** The share of the world's Mountains that are Volcanoes. The rules file doesn't give one, so this is a guess. */
exports.VOLCANO_SHARE = 0.06;
const change = (tile, TerrainType) => {
    tile.setTerrain(new TerrainType());
    tile.clearYieldCache(null);
};
/**
 * Tells a world's water apart, as a generator makes only Ocean: the Coast beside the land, the Sea for `SEA_WIDTH` tiles
 *  beyond it, and the Ocean past that. A lake is all Coast.
 */
const shapeWater = (world) => {
    let shore = world.filter((tile) => tile.isLand());
    const seen = new Set(shore);
    for (let distance = 0; distance <= exports.SEA_WIDTH; distance++) {
        shore = shore
            .flatMap((tile) => tile.getNeighbours())
            .filter((tile) => {
            if (seen.has(tile)) {
                return false;
            }
            seen.add(tile);
            return tile.terrain() instanceof Terrains_1.Ocean;
        });
        shore.forEach((tile) => change(tile, distance === 0 ? Terrains_1.Coast : Terrains_1.Sea));
    }
};
exports.shapeWater = shapeWater;
/** Turns a few Mountains into Volcanoes, and the Desert a river crosses into Flood Plain, keeping the river. */
const shapeLand = (world, terrainFeatureRegistry, randomNumberGenerator) => world.forEach((tile) => {
    if (tile.terrain() instanceof Terrains_1.Mountains &&
        randomNumberGenerator() < exports.VOLCANO_SHARE) {
        change(tile, Terrains_1.Volcano);
        return;
    }
    if (tile.terrain() instanceof Terrains_1.Desert &&
        (0, river_1.default)(tile, terrainFeatureRegistry)) {
        const features = terrainFeatureRegistry.getByTerrain(tile.terrain());
        change(tile, Terrains_1.FloodPlain);
        terrainFeatureRegistry.unregister(...features);
        terrainFeatureRegistry.register(...features.map((feature) => new feature.constructor(tile.terrain())));
    }
});
exports.shapeLand = shapeLand;
//# sourceMappingURL=shapeWorld.js.map