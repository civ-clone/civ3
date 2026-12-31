"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.RESISTANCE = void 0;
const Yields_1 = require("../../../world/Yields");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const Foreigners_1 = require("../../Foreigners");
exports.RESISTANCE = 'civ3-culture:resistance';
/** Those of a city's people who resist don't work: of what it makes, their share is lost, but for its food. */
const getRules = (game) => {
    const share = (city) => game
        .extension(Foreigners_1.foreigners)
        .getByCity(city)
        .reduce((total, entry) => total + entry.resisting(), 0) /
        Math.max(1, game.cityGrowth.getByCity(city).size());
    return [
        new YieldModifier_1.default('civ3-culture:city/yield-modifier/resistance', new Criterion_1.default((city) => share(city) > 0), new Effect_1.default((city, yields, base) => [Yields_1.Production, Yields_1.Trade].flatMap((YieldType) => {
            const lost = Math.floor(base
                .filter((cityYield) => cityYield instanceof YieldType)
                .reduce((total, cityYield) => total + cityYield.value(), 0) *
                share(city));
            return lost > 0 ? [new YieldType(-lost, exports.RESISTANCE)] : [];
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map