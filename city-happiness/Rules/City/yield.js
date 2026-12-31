"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const resisting_1 = require("../../../culture/lib/resisting");
const BornContent_1 = require("@civ-clone/base-city-happiness/Rules/BornContent");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const level_1 = require("../../../difficulty/level");
const getRules = (game) => {
    const { cityGrowth, difficulty } = game;
    // Every citizen past those the level has born content, but for any who resist, whoever the player is, and however many cities they have.
    const bornUnhappy = (city) => Math.max(0, cityGrowth.getByCity(city).size() -
        (0, resisting_1.default)(city, game) -
        (0, level_1.levelNumbers)(difficulty).bornContent);
    return [
        new BornContent_1.default('civ3-city-happiness:city/born-content', new Effect_1.default(() => (0, level_1.levelNumbers)(difficulty).bornContent)),
        new Yield_1.default('civ3-city-happiness:city/yield/population', new Criterion_1.default((city) => bornUnhappy(city) > 0), new Effect_1.default((city) => new Yields_1.PopulationUnhappiness(bornUnhappy(city)))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map