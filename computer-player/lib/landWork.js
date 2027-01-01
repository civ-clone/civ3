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
var _LandWork_game, _LandWork_turn, _LandWork_weights, _LandWork_waiting;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LandWork = exports.worth = exports.weightsOf = exports.wouldMake = exports.worksOn = exports.UNWORKED = exports.RESOURCE_ROAD = void 0;
const TileImprovements_1 = require("../../world/TileImprovements");
const Yields_1 = require("../../world/Yields");
const Actions_1 = require("../../unit/Actions");
const movementCost_1 = require("../../unit/Rules/Unit/movementCost");
const Yields_2 = require("@civ-clone/library-city/Yields");
const Yields_3 = require("@civ-clone/library-city/Yields");
const TerrainFeatures_1 = require("@civ-clone/library-world/TerrainFeatures");
const governmentTileYield_1 = require("../../world/lib/governmentTileYield");
const hasWater_1 = require("../../world/lib/hasWater");
const river_1 = require("../../world/lib/river");
const isHuman_1 = require("../../difficulty/isHuman");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const Units_1 = require("../../unit/Units");
const TerrainWorkSite_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite");
const resourceTable_1 = require("../../resources/resourceTable");
const structures_1 = require("../../structures/lib/structures");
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
        _LandWork_waiting.set(this, new Map());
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
    forgetLastTurn() {
        const turn = __classPrivateFieldGet(this, _LandWork_game, "f").turn.value();
        if (__classPrivateFieldGet(this, _LandWork_turn, "f") !== turn) {
            __classPrivateFieldSet(this, _LandWork_turn, turn, "f");
            __classPrivateFieldGet(this, _LandWork_waiting, "f").clear();
            __classPrivateFieldGet(this, _LandWork_weights, "f").clear();
        }
    }
    weights(city) {
        var _a;
        this.forgetLastTurn();
        const weights = (_a = __classPrivateFieldGet(this, _LandWork_weights, "f").get(city)) !== null && _a !== void 0 ? _a : (0, exports.weightsOf)(city);
        __classPrivateFieldGet(this, _LandWork_weights, "f").set(city, weights);
        return weights;
    }
    /**
     * What irrigating or mining `tile` adds to what it makes, by what its city is short of: 0 where nothing, or where it
     *  can't be done, for want of water or for a structure in the way.
     */
    gain(tile, player, kind) {
        const works = (0, exports.worksOn)(tile, __classPrivateFieldGet(this, _LandWork_game, "f")), found = this.cityFor(tile, player);
        // One is never dug up for the other, or workers would go to and fro as the city's needs do.
        if (found === null ||
            works.irrigated ||
            works.mined ||
            !(0, structures_1.standsBeside)(tile, kind === 'mined' ? TileImprovements_1.Mine : TileImprovements_1.Irrigation, __classPrivateFieldGet(this, _LandWork_game, "f"))) {
            return 0;
        }
        const [city, worked] = found, weights = this.weights(city), worthWith = (more) => (0, exports.worth)((0, exports.wouldMake)(tile, player, { ...works, ...more }, __classPrivateFieldGet(this, _LandWork_game, "f")), weights);
        const gain = (worthWith({ [kind]: true }) - worthWith({})) * (worked ? 1 : exports.UNWORKED);
        return kind === 'irrigated' &&
            gain > 0 &&
            !(0, hasWater_1.default)(tile, player, __classPrivateFieldGet(this, _LandWork_game, "f"))
            ? 0
            : gain;
    }
    /** What a road adds to `tile`: what trade its citizens make with one, and more where it joins a resource to the cities. */
    roadGain(tile, player) {
        const works = (0, exports.worksOn)(tile, __classPrivateFieldGet(this, _LandWork_game, "f")), found = this.cityFor(tile, player);
        if (found === null || works.road) {
            return 0;
        }
        const [, , without] = (0, exports.wouldMake)(tile, player, works, __classPrivateFieldGet(this, _LandWork_game, "f")), [, , commerce] = (0, exports.wouldMake)(tile, player, { ...works, road: true }, __classPrivateFieldGet(this, _LandWork_game, "f"));
        return ((commerce - without) * (found[1] ? 1 : exports.UNWORKED) +
            (this.isDeposit(tile) ? exports.RESOURCE_ROAD : 0));
    }
    /** What clearing pollution or a crater gives `tile` back: one of each thing it would make any of. */
    cleaningGain(tile, player) {
        const found = this.cityFor(tile, player);
        if (found === null ||
            !__classPrivateFieldGet(this, _LandWork_game, "f").tileImprovements
                .getByTile(tile)
                .some((improvement) => improvement instanceof TileImprovements_1.Pollution)) {
            return 0;
        }
        return ((0, exports.worth)((0, exports.wouldMake)(tile, player, (0, exports.worksOn)(tile, __classPrivateFieldGet(this, _LandWork_game, "f")), __classPrivateFieldGet(this, _LandWork_game, "f")).map((amount) => Math.min(amount, 1)), this.weights(found[0])) * (found[1] ? 1 : exports.UNWORKED));
    }
    isDeposit(tile) {
        return __classPrivateFieldGet(this, _LandWork_game, "f").terrainFeatures
            .getByTerrain(tile.terrain())
            .some((feature) => { var _a, _b; return ['luxury', 'strategic'].includes((_b = (_a = (0, resourceTable_1.resourceEntry)(feature)) === null || _a === void 0 ? void 0 : _a.kind) !== null && _b !== void 0 ? _b : ''); });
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
                value: this.roadGain(tile, player),
                turns: turnsFor(TileImprovements_1.Road, tile),
            },
            {
                improvement: 'cleanPollution',
                action: 'cleanPollution',
                value: this.cleaningGain(tile, player),
                turns: (0, movementCost_1.jobWork)(movementCost_1.workerJobs.find(([Job]) => Job === Actions_1.CleanPollution)[1], tile.terrain()),
            },
        ];
        return jobs.filter(({ value }) => value > 0);
    }
    /**
     * Whether a tile `city`'s citizens work wants a mine or water, and nobody is there to see to it: not one across the
     *  water, which nobody can walk to.
     */
    isWaiting(city) {
        this.forgetLastTurn();
        const player = city.player(), known = __classPrivateFieldGet(this, _LandWork_waiting, "f").get(city);
        // One taken this turn is another's to judge.
        if (known !== undefined && known[0] === player) {
            return known[1];
        }
        const land = __classPrivateFieldGet(this, _LandWork_game, "f").landMasses.getByTile(city.tile()), waiting = __classPrivateFieldGet(this, _LandWork_game, "f").workedTiles
            .getByCity(city)
            .map((worked) => worked.tile())
            .some((tile) => tile !== city.tile() &&
            tile.isLand() &&
            __classPrivateFieldGet(this, _LandWork_game, "f").landMasses.getByTile(tile) === land &&
            (this.gain(tile, player, 'mined') > 0 ||
                this.gain(tile, player, 'irrigated') > 0) &&
            !__classPrivateFieldGet(this, _LandWork_game, "f").units
                .getByTile(tile)
                .some((unit) => unit instanceof Units_1.Workers));
        __classPrivateFieldGet(this, _LandWork_waiting, "f").set(city, [player, waiting]);
        return waiting;
    }
    /**
     * Whether a route may be built on `tile` yet: the shared computer players, by Civ1's few turns for one, would have every
     *  tile a city can reach joined up before the ones it works were any use. A person's Workers on Automate may, as one
     *  with nothing it may do is handed back.
     */
    allowsRoute(tile, player) {
        const found = this.cityFor(tile, player);
        return (found === null ||
            found[1] ||
            (0, isHuman_1.default)(player, __classPrivateFieldGet(this, _LandWork_game, "f").clients) ||
            this.isDeposit(tile) ||
            !this.isWaiting(found[0]));
    }
    /**
     * Whether a worker may do `job` on `tile` of its own accord: anything but water or a mine the tile has no use for, or a
     *  route before the land in use is seen to.
     */
    allows(tile, player, job) {
        if ((0, TerrainWorkSite_1.isRouteJob)(job)) {
            return this.allowsRoute(tile, player);
        }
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
_LandWork_game = new WeakMap(), _LandWork_turn = new WeakMap(), _LandWork_weights = new WeakMap(), _LandWork_waiting = new WeakMap();
exports.default = LandWork;
//# sourceMappingURL=landWork.js.map