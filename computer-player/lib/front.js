"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nearest = exports.enemyCities = void 0;
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const enemies_1 = require("../../bombard/lib/enemies");
/** Where the cities of those at war with `player` are, but for the barbarians. */
const enemyCities = (player, game) => game.cities
    .filter((city) => !city.destroyed() &&
    !(0, isBarbarian_1.default)(city.player()) &&
    (0, enemies_1.default)(player, city.player(), game))
    .map((city) => city.tile());
exports.enemyCities = enemyCities;
/** How far, in tiles, `tile` is from the nearest of `cities`, or `Infinity` with none. */
const nearest = (tile, cities) => Math.min(...cities.map((city) => tile.distanceFrom(city)), Infinity);
exports.nearest = nearest;
//# sourceMappingURL=front.js.map