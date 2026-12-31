"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.tooLargeToJoin = void 0;
const CanJoinCity_1 = require("@civ-clone/base-unit-action-join-city/Rules/CanJoinCity");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const growthLimit_1 = require("../../../city-improvement/lib/growthLimit");
/** Whether `city` is as large as it can be without the building it needs, so that nobody can join it. */
const tooLargeToJoin = (city, game) => (0, growthLimit_1.default)(game.cityGrowth.getByCity(city), game) !== null;
exports.tooLargeToJoin = tooLargeToJoin;
const getRules = (game) => [
    new CanJoinCity_1.default('civ3-unit:unit/can-join-city/growth-limit', new Effect_1.default((unit, city) => !(0, exports.tooLargeToJoin)(city, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=canJoinCity.js.map