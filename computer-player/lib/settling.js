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
var _Settling_worth, _Settling_areas, _Settling_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Settling = exports.WORKERS_PER_CITY = exports.mayMakeSettlers = exports.SETTLING_SIZE = exports.SHARED = exports.FRESH_WATER = exports.ENOUGH = exports.CITY_DISTANCE = void 0;
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const Yields_1 = require("../../world/Yields");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Units_1 = require("../../unit/Units");
const freshWater_1 = require("../../world/lib/freshWater");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const level_1 = require("../../difficulty/level");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const terrainTable_1 = require("../../world/terrainTable");
const siteValue_1 = require("../../world/lib/siteValue");
const worldSize_1 = require("../../world/lib/worldSize");
/** Nearer than this to any city, nobody settles. */
exports.CITY_DISTANCE = 3;
/** How far a city's citizens go to work. */
const REACH = 2;
/** What a site's tiles come to, at the least: about eight good ones. */
exports.ENOUGH = 70;
/** What fresh water adds to a site, without which a town needs an Aqueduct to grow past 6. */
exports.FRESH_WATER = 15;
/** A tile that another city could work already is worth this much of what it would be. */
exports.SHARED = 0.4;
/** How large a city is before Settlers can leave it, as they take two citizens with them. */
exports.SETTLING_SIZE = 3;
/** Whether `city` has the people for Settlers, or will have by the time they are built. */
const mayMakeSettlers = (city, game) => {
    const size = game.cityGrowth.getByCity(city).size();
    return (size >= exports.SETTLING_SIZE ||
        (size === exports.SETTLING_SIZE - 1 && (0, reduceYields_1.reduceYield)(city.yields(), Yields_1.Food) > 0));
};
exports.mayMakeSettlers = mayMakeSettlers;
/** How many workers a computer player keeps for each of its cities. */
exports.WORKERS_PER_CITY = 1.5;
/** Where and how fast the computer players settle, for one game. */
class Settling {
    constructor(game) {
        // What a tile is worth to a city, with the terrain it was worked out from and how many features that had, as a deposit can
        //  run out or turn up: it is asked of every tile a player knows.
        _Settling_worth.set(this, new WeakMap());
        _Settling_areas.set(this, new WeakMap());
        _Settling_game.set(this, void 0);
        __classPrivateFieldSet(this, _Settling_game, game, "f");
    }
    tileWorth(tile) {
        const terrain = tile.terrain(), features = __classPrivateFieldGet(this, _Settling_game, "f").terrainFeatures.getByTerrain(terrain).length, known = __classPrivateFieldGet(this, _Settling_worth, "f").get(tile);
        if ((known === null || known === void 0 ? void 0 : known[0]) === terrain && known[1] === features) {
            return known[2];
        }
        const worth = (0, siteValue_1.tileWorth)(tile, __classPrivateFieldGet(this, _Settling_game, "f").terrainFeatures);
        __classPrivateFieldGet(this, _Settling_worth, "f").set(tile, [terrain, features, worth]);
        return worth;
    }
    areaOf(tile) {
        const known = __classPrivateFieldGet(this, _Settling_areas, "f").get(tile);
        if (known !== undefined) {
            return known;
        }
        const area = [
            tile.getSurroundingArea(REACH).entries(),
            tile.getSurroundingArea(2 * REACH).entries(),
        ];
        __classPrivateFieldGet(this, _Settling_areas, "f").set(tile, area);
        return area;
    }
    /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
    site(player, tile) {
        var _a;
        if (!((_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.city)) {
            return null;
        }
        const holder = (0, TileOwner_1.holderOf)(tile);
        if (holder !== null && holder !== player) {
            return null;
        }
        const [reach, near] = this.areaOf(tile), cities = near.filter((other) => __classPrivateFieldGet(this, _Settling_game, "f").cities.getByTile(other));
        if (cities.some((city) => city.distanceFrom(tile) < exports.CITY_DISTANCE)) {
            return null;
        }
        const worth = reach.reduce((total, other) => total +
            this.tileWorth(other) *
                (cities.some((city) => city.distanceFrom(other) <= REACH)
                    ? exports.SHARED
                    : 1), 0) + ((0, freshWater_1.default)(tile, __classPrivateFieldGet(this, _Settling_game, "f").terrainFeatures) ? exports.FRESH_WATER : 0);
        return worth < exports.ENOUGH ? null : { worth, crowded: false };
    }
    /** Whether `player` has fewer cities than the size of the world and the level allow for. */
    roomToGrow(player) {
        var _a, _b;
        const cities = __classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player);
        return (cities.length <
            ((0, worldSize_1.worldSizeOf)((_b = (_a = cities[0]) === null || _a === void 0 ? void 0 : _a.tile().map()) !== null && _b !== void 0 ? _b : null).optimalCities *
                (0, level_1.levelNumbers)(__classPrivateFieldGet(this, _Settling_game, "f").difficulty).optimalCities) /
                100);
    }
    /** Workers for each city, and one more for the next. */
    workersWanted(player) {
        return (1 +
            Math.ceil(__classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player).length * exports.WORKERS_PER_CITY));
    }
    /** Whether `city` builds Settlers before anything else: large enough, with few enough of them about already. */
    settlersFirst(city) {
        const player = city.player(), cities = __classPrivateFieldGet(this, _Settling_game, "f").cities.getByPlayer(player), founders = __classPrivateFieldGet(this, _Settling_game, "f").units
            .getByPlayer(player)
            .filter((unit) => unit.hasTrait(FoundsCities_1.default)).length, onOrder = cities.filter((other) => {
            var _a;
            return other !== city &&
                ((_a = __classPrivateFieldGet(this, _Settling_game, "f").cityBuilds
                    .getByCity(other)
                    .building()) === null || _a === void 0 ? void 0 : _a.item()) === Units_1.Settlers;
        }).length;
        return (
        // Whoever an add-on keeps out of the contest for the world, as a city state, has the city it wants.
        (0, civilizations_1.default)([player], __classPrivateFieldGet(this, _Settling_game, "f").rules).length > 0 &&
            founders + onOrder < 1 + Math.ceil(cities.length / 2) &&
            (0, exports.mayMakeSettlers)(city, __classPrivateFieldGet(this, _Settling_game, "f")) &&
            this.roomToGrow(player));
    }
}
exports.Settling = Settling;
_Settling_worth = new WeakMap(), _Settling_areas = new WeakMap(), _Settling_game = new WeakMap();
exports.default = Settling;
//# sourceMappingURL=settling.js.map