"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const AgeOfScience_1 = require("../../AgeOfScience");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Yields_1 = require("../../../city/Yields");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** An age of science adds to the research of every city, of what it made before its buildings added theirs. */
const getRules = (game) => [
    new YieldModifier_1.default('civ3-leaders:city/yield-modifier/age-of-science', new Priorities_1.Low(), new Criterion_1.default((city) => game.extension(AgeOfScience_1.agesOfScience).getByPlayer(city.player()) !== null), new Effect_1.default((city, yields, base) => {
        const value = Math.floor(((0, reduceYields_1.reduceYield)(base, Yields_1.Research) * AgeOfScience_1.AGE_OF_SCIENCE_PERCENT) /
            100);
        return value > 0 ? [new Yields_1.Research(value, 'AgeOfScience')] : [];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map