"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const drops_1 = require("../../lib/drops");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Airlift_1 = require("@civ-clone/base-unit-action-airlift/Airlift");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Units_1 = require("../../../unit/Units");
const Types_1 = require("../../../unit/Types");
const Paradrop_1 = require("@civ-clone/base-unit-action-paradrop/Paradrop");
const criteria_1 = require("@civ-clone/base-unit-action-airlift/lib/criteria");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const enemies_1 = require("../../../bombard/lib/enemies");
const criteria_2 = require("@civ-clone/base-unit-action-paradrop/lib/criteria");
const unitTable_1 = require("../../../unit/unitTable");
const steps_1 = require("../../../unit/lib/steps");
/** Whether an Airport can fly `unit` anywhere: what fights on land, and Workers. Not an army, nor guns. */
const fitsAircraft = (unit) => {
    var _a, _b;
    return unit instanceof Units_1.Workers ||
        (unit instanceof Types_1.Land &&
            !(unit instanceof Units_1.ArmyUnit) &&
            ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.attack) !== null && _b !== void 0 ? _b : unit.attack().value()) > 0);
};
const getRules = (game) => [
    new Action_1.default('civ3-airborne:unit/action/airlift', ...(0, criteria_1.default)({
        cityRegistry: game.cities,
        pendingEffectRegistry: game.pendingEffects,
        turn: game.turn,
    }, {
        canAirlift: (unit) => fitsAircraft(unit) && !(0, sleepAboard_1.isLandUnitAtSea)(unit),
        canAirliftFrom: (city) => (0, drops_1.hasAirport)(city, game),
    }), new Effect_1.default((unit, to, from = unit.tile()) => new Airlift_1.Airlift(from, to, unit, game.rules, game.cities, game.pendingEffects, game.turn))),
    new Action_1.default('civ3-airborne:unit/action/paradrop', ...(0, criteria_2.default)({
        unitImprovementRegistry: game.unitImprovements,
        unitRegistry: game.units,
    }, {
        canParadrop: (unit) => unit instanceof Types_1.Land,
        canDropFrom: () => true,
        range: Infinity,
        distance: steps_1.default,
    }), 
    // Not where no unit may go at all, as onto an add-on's natural wonder.
    (0, CanEnter_1.canEnterCriterion)(game.rules), 
    // Not onto a city, and not onto the land of somebody they aren't at war with.
    new Criterion_1.default((unit, to) => game.cities.getByTile(to) === null), new Criterion_1.default((unit, to) => {
        const holder = (0, TileOwner_1.holderOf)(to);
        return (holder === null ||
            holder === unit.player() ||
            (0, enemies_1.default)(unit.player(), holder, game));
    }), 
    // By its own means, or a Helicopter's.
    new Criterion_1.default((unit, to, from = unit.tile()) => {
        const distance = (0, steps_1.default)(from, to);
        return ((0, drops_1.canJump)(unit, from, distance, game) ||
            (0, drops_1.helicopterFor)(unit, from, distance, game) !== null);
    }), new Effect_1.default((unit, to, from = unit.tile()) => new Paradrop_1.Paradrop(from, to, unit, game.rules, game.cities, game.unitImprovements))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map