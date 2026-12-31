"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Types_1 = require("../../../unit/Types");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const traits_1 = require("@civ-clone/core-unit/traits");
const buildings_1 = require("../../../city-improvement/lib/buildings");
/** The moves each of the Wonders in `table` adds to its player's ships. */
const getRules = (table, game) => table
    .filter(({ shipMoves }) => shipMoves !== undefined)
    .map((entry) => new Yield_1.Yield(`civ3-wonder:unit/yield/${entry.building.name}`, new Priorities_1.Low(), new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Movement), new Criterion_1.default((unit) => (0, traits_1.isA)(unit, Types_1.Naval)), new Criterion_1.default((unit) => (0, buildings_1.playerHas)(unit.player(), entry, game) !== null), new Effect_1.default((unit, unitYield) => unitYield.add(entry.shipMoves, entry.building.name)), new Description_1.default({
    type: 'unit_movement',
    subject: entry.building,
    unit: Types_1.Naval,
    value: entry.shipMoves,
    scope: 'player',
})));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map