"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.trains = void 0;
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("../../../unit/UnitImprovements");
const buildings_1 = require("../../lib/buildings");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const traits_1 = require("@civ-clone/core-unit/traits");
const described_1 = require("../../lib/described");
/** Whether `entry` trains, and mends, units like `unit`. */
const trains = (entry, unit) => entry.veterans !== undefined && (0, traits_1.isA)(unit, described_1.trained[entry.veterans]);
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
        .map(({ building, veterans }) => ({
        type: 'veteran_units',
        subject: building,
        unit: described_1.trained[veterans],
    })))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map