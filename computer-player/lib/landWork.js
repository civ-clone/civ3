"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _LandWork_game, _LandWork_turn, _LandWork_weights;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LandWork = exports.worth = exports.weightsOf = exports.wouldMake = exports.worksOn = exports.UNWORKED = exports.RESOURCE_ROAD = void 0;
const TileImprovements_1 = require("../../world/TileImprovements");
const Yields_1 = require("../../world/Yields");
const movementCost_1 = require("../../unit/Rules/Unit/movementCost");
const Yields_2 = require("@civ-clone/library-city/Yields");
const Yields_3 = require("@civ-clone/library-city/Yields");
const TerrainFeatures_1 = require("@civ-clone/library-world/TerrainFeatures");
const governmentTileYield_1 = require("../../world/lib/governmentTileYield");
const river_1 = require("../../world/lib/river");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resourceTable_1 = require("../../resources/resourceTable");
const terrainTable_1 = require("../../world/terrainTable");
/** What a road to a resource is worth besides: the cities joined to it have it. */
exports.RESOURCE_ROAD = 4;
/** What improving a tile no citizen works yet is worth, against one that is worked. */
exports.UNWORKED = 0.5;
const worksOn = (tile, { tileImprovements }) => {
    const improvements = tileImprovements.getByTile(tile), has = (Improvement) => improvements.some((improvement) => improvement instanceof Improvement);
    return {
        irrigated: has(TileImprovements_1.Irrigation),
        mined: has(TileImprovements_1.Mine),
        road: has(TileImprovements_1.Road) || has(TileImprovements_1.Railroad),
        railroad: has(TileImprovements_1.Railroad),
    };
};
exports.worksOn = worksOn;
/** What `tile` would make for `player` with `works` on it, by the same tables as `world/Rules/Tile/yield`. */
const wouldMake = (tile, player, works, game) => {
    var _a;
    const entry = (0, terrainTable_1.terrainEntry)(tile.terrain());
    if (entry === null) {
        return [0, 0, 0];
    }
    const irrigation = works.irrigated ? entry.irrigation : 0, mine = works.mined ? entry.mine : 0;
    let food = entry.food + irrigation + (works.railroad && irrigation > 0 ? 1 : 0), shields = entry.shields + mine + (works.railroad && mine > 0 ? 1 : 0), commerce = entry.commerce + (works.road ? entry.road : 0);
    game.terrainFeatures.getByTerrain(tile.terrain()).forEach((feature) => {
        var _a, _b, _c;
        const resource = (0, resourceTable_1.resourceEntry)(feature);
        food += (_a = resource === null || resource === void 0 ? void 0 : resource.food) !== null && _a !== void 0 ? _a : 0;
        shields += ((_b = resource === null || resource === void 0 ? void 0 : resource.shields) !== null && _b !== void 0 ? _b : 0) + (feature instanceof TerrainFeatures_1.Shield ? 1 : 0);
        commerce += (_c = resource === null || resource === void 0 ? void 0 : resource.commerce) !== null && _c !== void 0 ? _c : 0;
    });
    if ((0, river_1.default)(tile, game.terrainFeatures)) {
        commerce += 1;
    }
    const government = (_a = game.playerGovernments.filter((playerGovernment) => playerGovernment.player() === player)[0]) !== null && _a !== void 0 ? _a : null;
    return [
        (0, governmentTileYield_1.governmentTileYield)(Yields_1.Food, food, government),
        (0, governmentTileYield_1.governmentTileYield)(Yields_1.Production, shields, government),
        (0, governmentTileYield_1.governmentTileYield)(Yields_1.Trade, commerce, government),
    ];
};
exports.wouldMake = wouldMake;
/** What `city` is short of: food while it hardly grows, and shields while it hardly builds. */
const weightsOf = (city) => {
    const yields = city.yields(), food = (0, reduceYields_1.reduceYield)(yields, Yields_2.Food), shields = (0, reduceYields_1.reduceYield)(yields, Yields_3.Production);
    return [food < 2 ? 3 : food < 4 ? 1.5 : 0.75, shields < 5 ? 2.5 : 1.75, 1];
};
exports.weightsOf = weightsOf;
const worth = (made, weights) => made.reduce((total, amount, index) => total + amount * weights[index], 0);
exports.worth = worth;
/** The turns it takes a worker who does one turn's work in each, as `TerrainJobValue` has it: theirs do more (`WorkRate`). */
const turnsFor = (improvement, tile) => (0, movementCost_1.jobWork)(movementCost_1.workerJobs.find(([, , Improvement]) => Improvement === improvement)[1], tile.terrain());
/** The land work worth doing, for one game. What a city is short of is worked out once a turn. */
class LandWork {
    constructor(game) {
        _LandWork_game.set(this, void 0);
        _LandWork_turn.set(this, null);
        _LandWork_weights.set(this, new Map());
        __classPrivateFieldSet(this, _LandWork_game, game, "f");
    }
    /** The city of `player`'s that works `tile`, or else the nearest that could, and whether it is worked. */
    cityFor(tile, player) {
        const worked = __classPrivateFieldGet(this, _LandWork_game, "f").workedTiles.getByTile(tile);
        if (worked !== null) {
            return worked.city().player() === player ? [worked.city(), true] : null;
        }
        const [city] = __classPrivateFieldGet(this, _LandWork_game, "f").cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed() && city.tiles().includes(tile))
            .sort((a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile));
        return city === undefined ? null : [city, false];
    }
    weights(city) {
        var _a;
        const turn = __classPrivateFieldGet(this, _LandWork_game, "f").turn.value();
        if (__classPrivateFieldGet(this, _LandWork_turn, "f") !== turn) {
            __classPrivateFieldSet(this, _LandWork_turn, turn, "f");
            __classPrivateFieldGet(this, _LandWork_weights, "f").clear();
        }
        const weights = (_a = __classPrivateFieldGet(this, _LandWork_weights, "f").get(city)) !== null && _a !== void 0 ? _a : (0, exports.weightsOf)(city);
        __classPrivateFieldGet(this, _LandWork_weights, "f").set(city, weights);
        return weights;
    }
    /** What irrigating or mining `tile` adds to what it makes, by what its city is short of: 0 where nothing. */
    gain(tile, player, kind) {
        const works = (0, exports.worksOn)(tile, __classPrivateFieldGet(this, _LandWork_game, "f")), found = this.cityFor(tile, player);
        // One is never dug up for the other, or workers would go to and fro as the city's needs do.
        if (found === null || works.irrigated || works.mined) {
            return 0;
        }
        const [city, worked] = found, weights = this.weights(city), worthWith = (more) => (0, exports.worth)((0, exports.wouldMake)(tile, player, { ...works, ...more }, __classPrivateFieldGet(this, _LandWork_game, "f")), weights);
        return ((worthWith({ [kind]: true }) - worthWith({})) * (worked ? 1 : exports.UNWORKED));
    }
    /** The jobs on `tile` that the shared computer players, who know Civ1's land, don't see for themselves. */
    jobs(tile, player) {
        if (!tile.isLand() ||
            __classPrivateFieldGet(this, _LandWork_game, "f").cities.getByTile(tile) !== null ||
            this.cityFor(tile, player) === null) {
            return [];
        }
        const mine = this.gain(tile, player, 'mined'), irrigation = this.gain(tile, player, 'irrigated'), jobs = [
            {
                improvement: 'mine',
                value: mine > irrigation ? mine : 0,
                turns: turnsFor(TileImprovements_1.Mine, tile),
            },
            {
                improvement: 'irrigation',
                value: irrigation >= mine ? irrigation : 0,
                turns: turnsFor(TileImprovements_1.Irrigation, tile),
            },
            {
                improvement: 'road',
                value: !(0, exports.worksOn)(tile, __classPrivateFieldGet(this, _LandWork_game, "f")).road &&
                    __classPrivateFieldGet(this, _LandWork_game, "f").terrainFeatures
                        .getByTerrain(tile.terrain())
                        .some((feature) => {
                        var _a, _b;
                        return ['luxury', 'strategic'].includes((_b = (_a = (0, resourceTable_1.resourceEntry)(feature)) === null || _a === void 0 ? void 0 : _a.kind) !== null && _b !== void 0 ? _b : '');
                    })
                    ? exports.RESOURCE_ROAD
                    : 0,
                turns: turnsFor(TileImprovements_1.Road, tile),
            },
        ];
        return jobs.filter(({ value }) => value > 0);
    }
    /** Whether a worker may do `job` on `tile` of its own accord: anything but water or a mine the tile has no use for. */
    allows(tile, player, job) {
        if (job !== 'irrigation' && job !== 'mine') {
            return true;
        }
        const mine = this.gain(tile, player, 'mined'), irrigation = this.gain(tile, player, 'irrigated');
        return job === 'mine'
            ? mine > 0 && mine > irrigation
            : irrigation > 0 && irrigation >= mine;
    }
}
exports.LandWork = LandWork;
_LandWork_game = new WeakMap(), _LandWork_turn = new WeakMap(), _LandWork_weights = new WeakMap();
exports.default = LandWork;
//# sourceMappingURL=landWork.js.map