"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../../city-improvement/lib/buildings");
const healingRules_1 = require("@civ-clone/base-unit-healing/lib/healingRules");
const army_1 = require("../../lib/army");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const created_1 = require("../../../city-improvement/Rules/Unit/created");
const fieldMedicine = buildings_1.allBuildings.filter(({ healsInEnemyLand }) => healsInEnemyLand);
/**
 * A unit that did nothing the turn before heals a hit point, or two in a city, and all of them in one with Barracks (a
 *  Harbour or an Airport, for ships and aircraft). In another player's land it heals nothing without Battlefield Medicine.
 */
const getRules = (game) => {
    const abroad = (unit) => {
        const holder = (0, TileOwner_1.holderOf)(unit.tile());
        return holder !== null && holder !== unit.player();
    };
    return (0, healingRules_1.default)({
        cityRegistry: game.cities,
        landMassRegistry: game.landMasses,
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
        unitRegistry: game.units,
    }, {
        prefix: 'civ3-unit',
        hitPointsPerStep: 1,
        restSteps: (unit) => abroad(unit) &&
            !fieldMedicine.some((entry) => (0, buildings_1.playerHas)(unit.player(), entry, game) !== null)
            ? 0
            : // Each member of an army heals.
                Math.max(1, (0, army_1.membersOf)(unit, game).length),
        inCityMultiplier: 2,
        fullHeal: (unit, city) => city !== null &&
            (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => (0, created_1.trains)(entry, unit)),
    });
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=healing.js.map