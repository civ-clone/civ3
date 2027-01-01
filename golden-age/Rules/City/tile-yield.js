"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Production_1 = require("@civ-clone/base-terrain-yield-production/Production");
const Trade_1 = require("@civ-clone/base-terrain-yield-trade/Trade");
const makesOneMore_1 = require("../../../world/lib/makesOneMore");
/**
 * In a golden age, each tile that makes a shield makes one more, and each that makes commerce the same. What the
 *  government takes comes after, so where it takes one off anything over two, a tile that makes two is no better.
 */
const getRules = (game) => [
    new CityTileYield_1.default('civ3-golden-age:city/tile-yield/golden-age', new Priorities_1.High(), new Criterion_1.default((city) => (0, goldenAge_1.goldenAgeApplies)(city.player(), game)), new Effect_1.default((city, tile, yields) => [Production_1.default, Trade_1.default].forEach((YieldType) => (0, makesOneMore_1.makesOneMore)(YieldType, goldenAge_1.GOLDEN_AGE, yields, game.playerGovernments.getByPlayer(city.player()))))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=tile-yield.js.map