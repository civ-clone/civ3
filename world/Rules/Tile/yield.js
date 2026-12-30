"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.RAILROAD_BONUS = exports.BONUS_GRASSLAND_SHIELDS = exports.RIVER_COMMERCE = void 0;
const Yields_1 = require("../../Yields");
const TileImprovements_1 = require("../../TileImprovements");
const TerrainFeatures_1 = require("../../TerrainFeatures");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const resourceTable_1 = require("../../../resources/resourceTable");
const terrainTable_1 = require("../../terrainTable");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-world/Rules/Yield");
const river_1 = require("../../lib/river");
/** What a river adds to a tile's commerce, a shield to a Grassland's production, and a railroad to a worked tile. */
exports.RIVER_COMMERCE = 1, exports.BONUS_GRASSLAND_SHIELDS = 1, exports.RAILROAD_BONUS = 1;
const kinds = [
    [Yields_1.Food, 'food'],
    [Yields_1.Production, 'shields'],
    [Yields_1.Trade, 'commerce'],
];
const improvements = [
    [TileImprovements_1.Irrigation, Yields_1.Food, 'irrigation'],
    [TileImprovements_1.Mine, Yields_1.Production, 'mine'],
    [TileImprovements_1.Road, Yields_1.Trade, 'road'],
];
/** The yields `amounts` gives, those of nothing left out. */
const yieldsOf = (amounts, provider) => kinds
    .filter(([, name]) => amounts[name] !== 0)
    .map(([YieldType, name]) => new YieldType(amounts[name], provider));
const getRules = (tileImprovementRegistry = TileImprovementRegistry_1.instance, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance) => {
    const has = (tile, Improvement) => tileImprovementRegistry
        .getByTile(tile)
        .some((improvement) => improvement instanceof Improvement), featuresOf = (tile) => terrainFeatureRegistry.getByTerrain(tile.terrain());
    return [
        new Yield_1.Yield('civ3-world:tile/yield/terrain', new Criterion_1.default((tile) => (0, terrainTable_1.terrainEntry)(tile.terrain()) !== null), new Effect_1.default((tile) => {
            const entry = (0, terrainTable_1.terrainEntry)(tile.terrain());
            return yieldsOf(entry, entry.terrain.name);
        }), new Description_1.default(...terrainTable_1.terrainTable.flatMap((entry) => kinds
            .filter(([, name]) => entry[name] !== 0)
            .map(([YieldType, name]) => ({
            type: 'terrain_yield',
            subject: entry.terrain,
            yield: YieldType,
            value: entry[name],
        }))))),
        // A resource adds to its terrain. Everyone's city has it, whether or not its player has learned to see it, as a
        //  tile's yields are the same for every player here.
        new Yield_1.Yield('civ3-world:tile/yield/resource', new Effect_1.default((tile) => featuresOf(tile).flatMap((feature) => {
            const entry = (0, resourceTable_1.resourceEntry)(feature);
            return entry === null ? [] : yieldsOf(entry, entry.resource.name);
        })), new Description_1.default(...resourceTable_1.resourceTable.flatMap((entry) => kinds
            .filter(([, name]) => entry[name] !== 0)
            .map(([YieldType, name]) => ({
            type: 'terrain_yield',
            subject: entry.resource,
            yield: YieldType,
            value: entry[name],
        }))))),
        new Yield_1.Yield('civ3-world:tile/yield/bonus-grassland', new Criterion_1.default((tile) => featuresOf(tile).some((feature) => feature instanceof TerrainFeatures_1.Shield)), new Effect_1.default(() => new Yields_1.Production(exports.BONUS_GRASSLAND_SHIELDS, TerrainFeatures_1.Shield.name))),
        new Yield_1.Yield('civ3-world:tile/yield/river', new Criterion_1.default((tile) => (0, river_1.default)(tile, terrainFeatureRegistry)), new Effect_1.default(() => new Yields_1.Trade(exports.RIVER_COMMERCE, TerrainFeatures_1.River.name)), new Description_1.default({
            type: 'terrain_yield',
            subject: TerrainFeatures_1.River,
            yield: Yields_1.Trade,
            value: exports.RIVER_COMMERCE,
        })),
        ...improvements.map(([Improvement, YieldType, name]) => new Yield_1.Yield(`civ3-world:tile/yield/${name}`, new Criterion_1.default((tile) => {
            var _a, _b;
            return ((_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a[name]) !== null && _b !== void 0 ? _b : 0) > 0 &&
                has(tile, Improvement);
        }), new Effect_1.default((tile) => new YieldType((0, terrainTable_1.terrainEntry)(tile.terrain())[name], Improvement.name)), new Description_1.default(...terrainTable_1.terrainTable
            .filter((entry) => entry[name] > 0)
            .map((entry) => ({
            type: 'improvement_yield',
            subject: entry.terrain,
            yield: YieldType,
            value: entry[name],
            improvement: Improvement,
        }))))),
        // A railroad adds to what irrigation or a mine already gives: nothing on a tile with neither.
        ...improvements.slice(0, 2).map(([Improvement, YieldType, name]) => new Yield_1.Yield(`civ3-world:tile/yield/railroad/${name}`, new Criterion_1.default((tile) => {
            var _a, _b;
            return has(tile, TileImprovements_1.Railroad) &&
                ((_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a[name]) !== null && _b !== void 0 ? _b : 0) > 0 &&
                has(tile, Improvement);
        }), new Effect_1.default(() => new YieldType(exports.RAILROAD_BONUS, TileImprovements_1.Railroad.name)), new Description_1.default(...terrainTable_1.terrainTable
            .filter((entry) => entry[name] > 0)
            .map((entry) => ({
            type: 'improvement_yield',
            subject: entry.terrain,
            yield: YieldType,
            value: exports.RAILROAD_BONUS,
            improvement: TileImprovements_1.Railroad,
        }))))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map