"use strict";
// The ids of this area's rules that another package may name: a set that supersedes one, or a host that switches or
//  describes it. Imported, a rename breaks the other package's build.
Object.defineProperty(exports, "__esModule", { value: true });
exports.REPEAT_UNIT_RULE = exports.FIRST_BUILD_DEFENDER_RULE = exports.CITY_SQUARE_WORK_RULE = exports.RAILROAD_MOVEMENT_RULE = exports.POPULATION_COST_RULE = exports.POPULATION_HOLD_RULE = exports.START_AFRESH_RULE = exports.HALVE_CITIES_RULE = void 0;
/** Every city near a nuclear detonation loses half its size. */
exports.HALVE_CITIES_RULE = 'civ3-unit:unit/detonated/halve-cities';
/** A unit that changes sides arrives as a new unit would: with no rank of its own, not fortified, and with no moves. */
exports.START_AFRESH_RULE = 'civ3-unit:unit/transferred/start-afresh';
/** A city too small for the citizens a unit takes waits to grow before it completes one. */
exports.POPULATION_HOLD_RULE = 'civ3-unit:city/hold/population';
/** A unit made of citizens costs its city them. */
exports.POPULATION_COST_RULE = 'civ3-unit:city/building-complete/population';
/** From one tile with a railroad to the next costs a land unit nothing. */
exports.RAILROAD_MOVEMENT_RULE = 'civ3-unit:unit/movement-cost/railroad';
/** Workers stop the work on a new city's tile that may not be done there. */
exports.CITY_SQUARE_WORK_RULE = 'civ3-unit:city/created/city-square-work';
/** A person's new city starts on a defender. */
exports.FIRST_BUILD_DEFENDER_RULE = 'civ3-unit:city/created/first-build-defender';
/** A person's city that finishes a unit starts another of the same. */
exports.REPEAT_UNIT_RULE = 'civ3-unit:city/building-complete/repeat-unit';
//# sourceMappingURL=RuleIds.js.map