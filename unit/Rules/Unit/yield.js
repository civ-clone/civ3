"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.baseStats = exports.SEAFARING_MOVES = void 0;
const unitTable_1 = require("../../unitTable");
const Yields_1 = require("@civ-clone/core-unit-transport/Yields");
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_2 = require("@civ-clone/core-unit/Yields");
const Types_1 = require("../../Types");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
/** What a Seafaring civilization's ships have besides. */
exports.SEAFARING_MOVES = 1;
/**
 * Each unit's attack, defence, movement and visibility before any modifier, as the unit table has them.
 */
exports.baseStats = unitTable_1.unitTable.map(({ unit, attack, defence, movement, abilities }) => [unit, attack, defence, movement, (abilities === null || abilities === void 0 ? void 0 : abilities.includes('radar')) ? 2 : 1]);
const getRules = (transportRegistry = TransportRegistry_1.instance) => [
    ...exports.baseStats.flatMap(([UnitType, attack = 1, defence = 1, movement = 1, visibility = 1]) => (0, Yield_1.unitYield)(UnitType, attack, defence, movement, visibility)),
    new Yield_1.Yield('civ3-unit:unit/yield/seafaring', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_2.Movement), new Criterion_1.default((unit) => unit instanceof Types_1.Naval &&
        (0, hasCivilizationTrait_1.default)(unit.player(), 'seafaring')), new Effect_1.default((unit, unitYield) => unitYield.add(exports.SEAFARING_MOVES, 'seafaring'))),
    ...unitTable_1.unitTable
        .filter(({ carries }) => carries !== undefined)
        .map(({ unit, carries }) => [unit, carries])
        .flatMap(([UnitType, capacity]) => [
        new Yield_1.Yield(`civ3-unit:unit/yield/capacity/${UnitType.name}`, new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Capacity), new Criterion_1.default((unit) => unit instanceof UnitType), new Effect_1.default((unit, unitYield) => unitYield.set(capacity))),
        new Yield_1.Yield(`civ3-unit:unit/yield/cargo-weight/${UnitType.name}`, new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.CargoWeight), new Effect_1.default((unit, unitYield) => unitYield.set(transportRegistry.getByTransport(unit).length))),
    ]),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map