"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const freeAdvance_1 = require("../../../science/lib/freeAdvance");
/** The advances each of the Wonders in `table` brings its builder at once. */
const getRules = (table, game) => table
    .filter(({ freeAdvances }) => freeAdvances !== undefined)
    .map(({ building, freeAdvances }) => new BulidingComplete_1.default(`civ3-wonder:city/building-complete/${building.name}`, new Criterion_1.default((cityBuild, built) => built instanceof building), new Effect_1.default((cityBuild) => (0, freeAdvance_1.default)(game, game.playerResearch.getByPlayer(cityBuild.city().player()), freeAdvances))));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-complete.js.map