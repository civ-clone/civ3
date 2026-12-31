"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.RESISTANCE = void 0;
const Yields_1 = require("../../../world/Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resisting_1 = require("../../lib/resisting");
exports.RESISTANCE = 'civ3-culture:resistance';
/** Of what a city makes, the share of those of its people who resist is lost: they work no tiles. The food
 *  of the city's own tile is there without them. */
const getRules = (game) => [
    new Yield_1.default('civ3-culture:city/yield/resistance', 
    // After corruption (High) has taken its part, and before the commerce is shared out and any building adds to it.
    new Priority_1.default(1500), new Criterion_1.default((city) => (0, resisting_1.default)(city, game) > 0), new Effect_1.default((city, yields) => {
        const share = Math.min(1, (0, resisting_1.default)(city, game) /
            Math.max(1, game.cityGrowth.getByCity(city).size()));
        return [Yields_1.Food, Yields_1.Production, Yields_1.Trade].flatMap((YieldType) => {
            const own = YieldType === Yields_1.Food
                ? (0, reduceYields_1.reduceYield)(city.tile().yields(city.player()), Yields_1.Food)
                : 0, lost = Math.floor(Math.max(0, (0, reduceYields_1.reduceYield)(yields, YieldType) - own) * share);
            return lost > 0 ? [new YieldType(-lost, exports.RESISTANCE)] : [];
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=resistance.js.map