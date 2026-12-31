"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.trains = exports.trained = void 0;
const Types_1 = require("../../../unit/Types");
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("../../../unit/UnitImprovements");
const buildings_1 = require("../../lib/buildings");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const traits_1 = require("@civ-clone/core-unit/traits");
/** The units each kind of building trains. */
exports.trained = { land: Types_1.Land, sea: Types_1.Naval, air: Types_1.Air };
/** Whether `entry` trains, and mends, units like `unit`. */
const trains = (entry, unit) => entry.veterans !== undefined && (0, traits_1.isA)(unit, exports.trained[entry.veterans]);
exports.trains = trains;
/**
 * A unit that can fight is a veteran from a city with Barracks (or a Harbour or an Airport, for ships and aircraft), its
 *  own or a Wonder's. It is granted as a promotion, so an add-on can give something else in its place.
 */
const getRules = (table, game) => [
    new Created_1.default('civ3-city-improvement:unit/created/veteran', new Criterion_1.default((unit) => unit.city() !== null), new Criterion_1.default((unit) => unit.attack().value() > 0 || unit.defence().value() > 0), new Effect_1.default((unit) => {
        const training = (0, buildings_1.activeBuildings)(unit.city(), game).find(({ entry }) => (0, exports.trains)(entry, unit));
        if (training !== undefined) {
            (0, promotions_1.grantPromotion)(unit, UnitImprovements_1.Veteran, 'building', {
                ruleRegistry: game.rules,
                unitImprovementRegistry: game.unitImprovements,
            }, training.entry.building);
        }
    }), new Description_1.default(...table
        .filter(({ veterans }) => veterans !== undefined)
        .map(({ building }) => ({
        type: 'unit_improvement',
        subject: building,
        improvement: UnitImprovements_1.Veteran,
    })))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map