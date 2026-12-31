"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ransack = void 0;
const Yields_1 = require("@civ-clone/library-city/Yields");
const plunder_1 = require("../../city/Rules/City/plunder");
/**
 * Barbarians who get into `city` don't keep it. They make off with the city's share of its player's gold, or wreck what it
 *  was building, by chance where there are both. The sources say no more than that: the share is what a civilization
 *  would plunder by taking it.
 */
const ransack = (city, barbarians, game) => {
    var _a;
    const owner = city.player(), sizeOf = (each) => game.cityGrowth.getByCity(each).size(), treasury = game.playerTreasuries
        .getByPlayer(owner)
        .find((treasury) => treasury.yield() === Yields_1.Gold), held = (_a = treasury === null || treasury === void 0 ? void 0 : treasury.value()) !== null && _a !== void 0 ? _a : 0, gold = Math.min(held, Math.max(0, (0, plunder_1.plunderShare)(sizeOf(city), held, game.cities
        .getByPlayer(owner)
        .reduce((total, each) => total + sizeOf(each), 0)))), progress = game.cityBuilds.getByCity(city).progress(), shields = progress.value(), takesGold = gold > 0 && (shields <= 0 || game.rng() < 0.5);
    if (takesGold) {
        treasury.subtract(gold);
    }
    else if (shields > 0) {
        progress.set(0);
    }
    game.engine.emit('city:ransacked', city, barbarians, {
        gold: takesGold ? gold : 0,
        shields: takesGold ? 0 : Math.max(0, shields),
    });
};
exports.ransack = ransack;
exports.default = exports.ransack;
//# sourceMappingURL=ransack.js.map