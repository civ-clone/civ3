"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FoundColony_1 = require("../../FoundColony");
const Units_1 = require("../../../unit/Units");
const colonies_1 = require("../../lib/colonies");
const getRules = (game) => [
    new Action_1.default('civ3-colonies:unit/action/found-colony', new Criterion_1.default((unit) => unit instanceof Units_1.Workers), new Criterion_1.default((unit, to, from = unit.tile()) => to === from), new Criterion_1.default((unit) => unit.moves().value() > 0), new Criterion_1.default((unit, to) => (0, colonies_1.maySettle)(unit.player(), to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new FoundColony_1.default(from, to, unit, game.rules))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map