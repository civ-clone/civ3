"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ExpectedMovementCost_1 = require("@civ-clone/core-world-path/Rules/ExpectedMovementCost");
/** A step that costs more than a turn's moves takes the turn and no longer, for planning a route. */
const getRules = () => [
    new ExpectedMovementCost_1.default('civ3-unit:unit/expected-movement-cost/one-turn', new Effect_1.default((unit, cost, movement) => Math.min(cost, Math.max(movement, 0) || cost))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=expectedMovementCost.js.map