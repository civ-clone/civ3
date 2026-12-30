"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ShortStepChance_1 = require("@civ-clone/core-world-path/Rules/ShortStepChance");
/** A unit with any moves left is sure of its step, for estimating a route's turns. */
const getRules = () => [
    new ShortStepChance_1.default('civ3-unit:unit/short-step-chance/certain', new Effect_1.default(() => 1)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=shortStepChance.js.map