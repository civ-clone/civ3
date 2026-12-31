"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.CLEAR_YIELD_CACHE = exports.CLEAR_IMPROVEMENTS = exports.KEEP_FEATURES = void 0;
const Types_1 = require("@civ-clone/core-terrain/Types");
const Terrains_1 = require("../../Terrains");
const TileImprovements_1 = require("../../TileImprovements");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const TerrainFeatures_1 = require("../../TerrainFeatures");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
const replaceFeatures_1 = require("@civ-clone/base-terrain-feature/lib/replaceFeatures");
const terrainTable_1 = require("../../terrainTable");
exports.KEEP_FEATURES = 'civ3-world:terrain-changed/keep-features';
exports.CLEAR_IMPROVEMENTS = 'civ3-world:terrain-changed/clear-improvements';
exports.CLEAR_YIELD_CACHE = 'civ3-world:terrain-changed/clear-yield-cache';
/**
 * What changing a tile's terrain does: its river and its resource stay, whatever the new terrain, but not a Grassland's
 *  shield on anything else; a Forest planted over a mine or irrigation takes it away, as does any terrain that can't
 *  have it; and its yields are worked out again.
 */
const getRules = (terrainFeatureRegistry = TerrainFeatureRegistry_1.instance, playerRegistry = PlayerRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new TerrainChanged_1.default(exports.KEEP_FEATURES, new High_1.default(), new Effect_1.default((0, replaceFeatures_1.default)(terrainFeatureRegistry, (features, to) => features
        .filter((feature) => !(feature instanceof TerrainFeatures_1.Shield) || to instanceof Terrains_1.Grassland)
        .map((feature) => new feature.constructor(to))))),
    new TerrainChanged_1.default(exports.CLEAR_IMPROVEMENTS, new Effect_1.default((tile, from, to) => {
        const entry = (0, terrainTable_1.terrainEntry)(to);
        tileImprovementRegistry
            .getByTile(tile)
            .filter((improvement) => to instanceof Types_1.Water ||
            (improvement instanceof TileImprovements_1.Irrigation &&
                (to instanceof Terrains_1.Forest || !(entry === null || entry === void 0 ? void 0 : entry.irrigation))) ||
            (improvement instanceof TileImprovements_1.Mine &&
                (to instanceof Terrains_1.Forest || !(entry === null || entry === void 0 ? void 0 : entry.mine))))
            .forEach((improvement) => {
            ruleRegistry.process(Removed_1.default, tile, improvement);
        });
    })),
    // Nothing else works a tile's yields out again when its terrain changes.
    new TerrainChanged_1.default(exports.CLEAR_YIELD_CACHE, new Effect_1.default((tile) => {
        tile.clearYieldCache(null);
        playerRegistry.forEach((player) => tile.clearYieldCache(player));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terrain-changed.js.map