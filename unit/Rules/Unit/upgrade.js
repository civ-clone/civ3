"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.upgradeGold = exports.UPGRADE_GOLD_PER_SHIELD = void 0;
const CanUpgradeHere_1 = require("@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("../../UnitImprovements");
const UpgradeCost_1 = require("@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost");
const UpgradeTarget_1 = require("@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget");
const Upgraded_1 = require("@civ-clone/base-unit-upgrade/lib/Rules/Upgraded");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const cityCanBuild_1 = require("../../lib/cityCanBuild");
const paidUpgrades_1 = require("@civ-clone/base-unit-action-upgrade/lib/paidUpgrades");
const created_1 = require("../../../city-improvement/Rules/Unit/created");
const unitTable_1 = require("../../unitTable");
const civilizationUnits_1 = require("../../lib/civilizationUnits");
/** Gold for each shield the new unit costs more than the old. */
exports.UPGRADE_GOLD_PER_SHIELD = 3;
const halvers = buildings_1.allBuildings.filter(({ halvesUpgrades }) => halvesUpgrades);
/** What it costs to make a `From` a `To`, in gold: never less than nothing, and half of it rounded down. */
const upgradeGold = (From, To, halved = false) => {
    var _a, _b, _c, _d;
    const gold = exports.UPGRADE_GOLD_PER_SHIELD *
        Math.max(0, ((_b = (_a = (0, unitTable_1.unitEntry)(To)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0) - ((_d = (_c = (0, unitTable_1.unitEntry)(From)) === null || _c === void 0 ? void 0 : _c.cost) !== null && _d !== void 0 ? _d : 0));
    return halved ? Math.floor(gold / 2) : gold;
};
exports.upgradeGold = upgradeGold;
/**
 * Upgrading a unit for gold, in one of its player's cities with a building that trains its kind (Barracks, or a Harbour
 *  or an Airport): to the last unit of its line that the city could build, so with the resources that takes, passing over
 *  any that it couldn't. An elite unit starts again as a veteran, having new weapons to learn.
 */
const getRules = (game) => {
    const canBuild = (0, cityCanBuild_1.default)(game), cityOf = (unit, tile = unit.tile()) => {
        const city = game.cities.getByTile(tile);
        return (city === null || city === void 0 ? void 0 : city.player()) === unit.player() ? city : null;
    };
    return [
        new UpgradeTarget_1.default('civ3-unit:unit/upgrade-target', new Effect_1.default((unit) => {
            const city = cityOf(unit), civilization = unit.player().civilization()
                .constructor;
            let target = null;
            if (city === null) {
                return null;
            }
            for (let next = (0, civilizationUnits_1.upgradeFor)(unit.sourceClass(), civilization); next !== null; next = (0, civilizationUnits_1.upgradeFor)(next, civilization)) {
                if (canBuild(city, next)) {
                    target = next;
                }
            }
            return target;
        })),
        new UpgradeCost_1.default('civ3-unit:unit/upgrade-cost', new Effect_1.default((unit, Target) => (0, exports.upgradeGold)(unit.sourceClass(), Target, halvers.some((entry) => (0, buildings_1.playerHas)(unit.player(), entry, game) !== null)))),
        new CanUpgradeHere_1.default('civ3-unit:unit/can-upgrade-here', new Effect_1.default((unit, tile) => {
            const city = cityOf(unit, tile);
            return (city !== null &&
                (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => (0, created_1.trains)(entry, unit)));
        })),
        ...(0, paidUpgrades_1.paidUpgradeRules)('civ3-unit', game),
        new Upgraded_1.default('civ3-unit:unit/upgraded/elite-to-veteran', new Criterion_1.default((unit) => game.unitImprovements
            .getByUnit(unit)
            .some((improvement) => improvement instanceof UnitImprovements_1.Elite)), new Effect_1.default((unit) => {
            const improvements = game.unitImprovements.getByUnit(unit);
            game.unitImprovements.unregister(...improvements.filter((improvement) => improvement instanceof UnitImprovements_1.Elite));
            if (!improvements.some((improvement) => improvement instanceof UnitImprovements_1.Veteran)) {
                game.unitImprovements.register(new UnitImprovements_1.Veteran(unit));
            }
            // Not killed by having one hit point fewer.
            const [, most] = unit.hitPoints();
            if (unit.damage() >= most) {
                unit.setDamage(most - 1);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=upgrade.js.map