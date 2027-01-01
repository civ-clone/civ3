"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nearest = exports.citiesByLand = exports.enemyCities = void 0;
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const enemies_1 = require("../../bombard/lib/enemies");
/** Where the cities of those at war with `player` are, but for the barbarians. */
const enemyCities = (player, game) => game.cities
    .filter((city) => !city.destroyed() &&
    !(0, isBarbarian_1.default)(city.player()) &&
    (0, enemies_1.default)(player, city.player(), game))
    .map((city) => city.tile());
exports.enemyCities = enemyCities;
/** `player`'s cities that somebody at `from` can get to by land. */
const citiesByLand = (player, from, { cities, landMasses }) => {
    const land = landMasses.getByTile(from);
    return cities
        .getByPlayer(player)
        .filter((city) => {
        var _a;
        return !city.destroyed() &&
            (city.tile() === from || ((_a = land === null || land === void 0 ? void 0 : land.hasTile(city.tile())) !== null && _a !== void 0 ? _a : false));
    });
};
exports.citiesByLand = citiesByLand;
/** How far, in tiles, `tile` is from the nearest of `cities`, or `Infinity` with none. */
const nearest = (tile, cities) => Math.min(...cities.map((city) => tile.distanceFrom(city)), Infinity);
exports.nearest = nearest;
//# sourceMappingURL=front.js.map