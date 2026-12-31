"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const handed_1 = require("../../lib/handed");
const BulidingCancelled_1 = require("@civ-clone/core-city-build/Rules/BulidingCancelled");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ProductionChanged_1 = require("@civ-clone/core-city-build/Rules/ProductionChanged");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const isWonder = (Item) => Object.prototype.isPrototypeOf.call(Wonder_1.default, Item);
/** What people, or a military leader, gave to something else never goes to a Great Wonder, though it does to all others. */
const getRules = (game) => [
    new ProductionChanged_1.default('civ3-city-orders:city/production-changed/not-to-wonders', new Effect_1.default((cityBuild, from, to, progress) => isWonder(to)
        ? Math.max(0, progress - (0, handed_1.handed)(cityBuild, game))
        : progress)),
    // Given up while it was a Wonder, when they were lost already.
    new BulidingCancelled_1.default('civ3-city-orders:city/building-cancelled/forget-handed', new Criterion_1.default((cityBuild, item) => isWonder(item)), new Effect_1.default((cityBuild) => (0, handed_1.forgetHanded)(cityBuild, game))),
    new BulidingComplete_1.default('civ3-city-orders:city/building-complete/forget-handed', new Effect_1.default((cityBuild) => (0, handed_1.forgetHanded)(cityBuild, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=production-changed.js.map