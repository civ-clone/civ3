"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workTiles = exports.SHIELD = exports.GROWS_WITH = void 0;
const Yields_1 = require("../../world/Yields");
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const WorkedTile_1 = require("@civ-clone/core-city/WorkedTile");
const growthLimit_1 = require("../../city-improvement/lib/growthLimit");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** The food a city that can grow has to spare each turn, where its tiles have it: a citizen's, if one stops working. */
exports.GROWS_WITH = 2;
/** What a shield is worth beside a tile's trade. */
exports.SHIELD = 2;
/**
 * Puts those of `city`'s citizens who work the land where they do the most good: with food enough to grow, or only to feed
 *  it once it can't grow for want of an Aqueduct or a Hospital, unless it riots, as an
 *  Entertainer to calm it has to be fed; and beyond that where they make the most shields and trade.
 *  Placed for food first, as a person's are to begin with, they'd never make the shields for one.
 */
const workTiles = (city, game) => {
    const { workedTiles } = game, now = workedTiles
        .getByCity(city)
        .filter((worked) => worked.tile() !== city.tile()), seen = game.playerWorlds.getByPlayer(city.player()), rules = city.tileYieldRules(), worthOf = (tile) => {
        const yields = city.tileYields(tile, rules), [food, shields, trade] = [Yields_1.Food, Yields_1.Production, Yields_1.Trade].map((Type) => (0, reduceYields_1.reduceYield)(yields, Type));
        return { tile, food, worth: shields * exports.SHIELD + trade };
    }, tiles = city
        .tiles()
        .entries()
        .filter((tile) => {
        var _a;
        return tile !== city.tile() &&
            (((_a = workedTiles.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.city()) === city ||
                (workedTiles.tileCanBeWorkedBy(tile, city) && seen.includes(tile)));
    })
        .map(worthOf)
        .sort((a, b) => b.worth - a.worth || b.food - a.food), working = tiles.slice(0, now.length), idle = tiles.slice(now.length), yields = city.yields(), wanted = (0, growthLimit_1.growthLimit)(game.cityGrowth.getByCity(city), game) === null ||
        game.rules
            .process(CivilDisorder_1.default, city, yields)
            .some((riots) => riots)
        ? exports.GROWS_WITH
        : 0;
    // What the food is short by, if they all worked the best of the rest.
    let short = wanted -
        (0, reduceYields_1.reduceYield)(yields, Yields_1.Food) +
        now.reduce((total, worked) => total + worthOf(worked.tile()).food, 0) -
        working.reduce((total, { food }) => total + food, 0);
    // One at a time, whichever change costs the least for the food it brings.
    while (short > 0) {
        let best = null;
        working.forEach((from, index) => idle.forEach((to, other) => {
            const food = Math.min(to.food - from.food, short), cost = (from.worth - to.worth) / food;
            if (food > 0 && (best === null || cost < best[3])) {
                best = [index, other, to.food - from.food, cost];
            }
        }));
        if (best === null) {
            break;
        }
        const [index, other, food] = best;
        [working[index], idle[other]] = [idle[other], working[index]];
        short -= food;
    }
    const chosen = new Set(working.map(({ tile }) => tile)), leaves = now.filter((worked) => !chosen.has(worked.tile())), kept = new Set(now.map((worked) => worked.tile()));
    if (leaves.length === 0) {
        return;
    }
    workedTiles.unregister(...leaves);
    workedTiles.register(...[...chosen]
        .filter((tile) => !kept.has(tile))
        .map((tile) => new WorkedTile_1.default(tile, city)));
};
exports.workTiles = workTiles;
exports.default = exports.workTiles;
//# sourceMappingURL=workTiles.js.map