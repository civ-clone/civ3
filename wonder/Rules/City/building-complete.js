"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.oneEachRules = exports.getRules = void 0;
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const SmallWonders_1 = require("../../SmallWonders");
const freeAdvance_1 = require("../../../science/lib/freeAdvance");
/** The advances each of the Wonders in `table` brings its builder at once. */
const getRules = (table, game) => table
    .filter(({ freeAdvances }) => freeAdvances !== undefined)
    .map(({ building, freeAdvances }) => new BulidingComplete_1.default(`civ3-wonder:city/building-complete/${building.name}`, new Criterion_1.default((cityBuild, built) => built instanceof building), new Effect_1.default((cityBuild) => (0, freeAdvance_1.default)(game.playerResearch.getByPlayer(cityBuild.city().player()), freeAdvances))));
exports.getRules = getRules;
/** Once a civilization has a small Wonder, no other of its cities goes on building another. */
const oneEachRules = (game) => [
    new BulidingComplete_1.default('civ3-wonder:city/building-complete/one-each', 
    // Once it stands, as what its cities can build is asked again.
    new Low_1.default(), new Criterion_1.default((cityBuild, built) => built instanceof SmallWonders_1.SmallWonder), new Effect_1.default((cityBuild, built) => game.cityBuilds
        .filter((other) => {
        var _a;
        return other !== cityBuild &&
            other.city().player() === cityBuild.city().player() &&
            ((_a = other.building()) === null || _a === void 0 ? void 0 : _a.item()) === built.constructor;
    })
        .forEach((other) => other.revalidate()))),
];
exports.oneEachRules = oneEachRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-complete.js.map