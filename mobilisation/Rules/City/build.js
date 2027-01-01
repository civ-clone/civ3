"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const military_1 = require("../../lib/military");
const mobilise_1 = require("../../lib/mobilise");
/** A mobilised civilization starts no building or Wonder but the military ones. What is under way may be finished. */
const getRules = (game) => [
    new Build_1.Build('civ3-mobilisation:city/build/military-only', CityImprovement_1.default, new Criterion_1.default((city, BuildItem) => Object.prototype.isPrototypeOf.call(CityImprovement_1.default, BuildItem) &&
        !(0, military_1.isMilitaryBuilding)(BuildItem)), new Effect_1.default((city) => new Criterion_1.default(() => !(0, mobilise_1.isMobilised)(city.player(), game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map