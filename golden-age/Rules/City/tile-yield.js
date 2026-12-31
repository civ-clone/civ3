"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const governmentTileYield_1 = require("../../../world/lib/governmentTileYield");
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Production_1 = require("@civ-clone/base-terrain-yield-production/Production");
const Trade_1 = require("@civ-clone/base-terrain-yield-trade/Trade");
/**
 * In a golden age, each tile that makes a shield makes one more, and each that makes commerce the same. What the
 *  government takes comes after, so where it takes one off anything over two, a tile that makes two is no better.
 */
const getRules = (game) => [
    new CityTileYield_1.default('civ3-golden-age:city/tile-yield/golden-age', new Priorities_1.High(), new Criterion_1.default((city) => (0, goldenAge_1.goldenAgeApplies)(city.player(), game)), new Effect_1.default((city, tile, yields) => [Production_1.default, Trade_1.default].forEach((YieldType) => {
        const ofType = yields.filter((tileYield) => tileYield instanceof YieldType), made = ofType
            .flatMap((tileYield) => tileYield.values())
            .filter(([, provider]) => provider !== governmentTileYield_1.DESPOTISM_PENALTY)
            .reduce((total, [value]) => total + value, 0), now = ofType.reduce((total, tileYield) => total + tileYield.value(), 0);
        if (made < 1) {
            return;
        }
        const added = (0, governmentTileYield_1.despotismPenalty)(made + 1, game.playerGovernments.getByPlayer(city.player())) - now;
        if (added > 0) {
            yields.push(new YieldType(added, goldenAge_1.GOLDEN_AGE));
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=tile-yield.js.map