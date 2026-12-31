"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Units_1 = require("../../../unit/Units");
const structures_1 = require("../../lib/structures");
const getRules = (game) => structures_1.structureTable.map((entry) => new Action_1.default(`civ3-structures:unit/action/build-${entry.name}`, new Criterion_1.default((unit) => unit instanceof Units_1.Workers), new Criterion_1.default((unit, to, from = unit.tile()) => to === from), new Criterion_1.default((unit) => unit.moves().value() > 0), new Criterion_1.default((unit, to) => (0, structures_1.mayBuild)(entry, unit.player(), to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new entry.build(from, to, unit, game.rules))));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map