"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Types_1 = require("../../../unit/Types");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const aircraft_1 = require("../../lib/aircraft");
/** Aircraft never move a tile at a time: they fly missions, and rebase. A missile is driven over land. */
const getRules = () => [
    new CanEnter_1.default('civ3-bombard:unit/can-enter/aircraft', new Criterion_1.default((unit) => unit instanceof Types_1.Air), new Effect_1.default((unit, to) => !(0, aircraft_1.isAircraft)(unit) && to.isLand())),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=canEnter.js.map