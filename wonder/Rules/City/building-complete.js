"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dropRepeatRules = exports.oneEachRules = exports.getRules = void 0;
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../../city/Yields");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const SmallWonders_1 = require("../../SmallWonders");
const freeAdvance_1 = require("../../../science/lib/freeAdvance");
/** The advances each of the Wonders in `table` brings its builder at once. */
const getRules = (table, game) => table
    .filter(({ freeAdvances }) => freeAdvances !== undefined)
    .map(({ building, freeAdvances }) => new BulidingComplete_1.default(`civ3-wonder:city/building-complete/${building.name}`, new Criterion_1.default((cityBuild, built) => built instanceof building), new Effect_1.default((cityBuild) => (0, freeAdvance_1.default)(game, game.playerResearch.getByPlayer(cityBuild.city().player()), freeAdvances))));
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
/**
 * The same as a city's shields go in, for one that came to its player with a small Wonder under way that they have
 *  already, or that a saved game has building one: its shields are kept.
 */
const dropRepeatRules = (game) => [
    new ProcessYield_1.default('civ3-wonder:city/process-yield/one-each', new High_1.default(), new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Production), new Criterion_1.default((cityYield, city) => {
        var _a, _b;
        const Item = (_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item();
        return (Item !== undefined &&
            Object.prototype.isPrototypeOf.call(SmallWonders_1.SmallWonder, Item) &&
            game.cityImprovements
                .getByType(Item)
                .some((built) => built.city().player() === city.player()));
    }), new Effect_1.default((cityYield, city) => game.cityBuilds.getByCity(city).revalidate())),
];
exports.dropRepeatRules = dropRepeatRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-complete.js.map