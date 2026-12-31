"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.mayRearm = exports.REARM = void 0;
const growth_1 = require("./growth");
const CityImprovements_1 = require("../../../city-improvement/CityImprovements");
const BuildPriority_1 = require("@civ-clone/core-city-build/Rules/BuildPriority");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../../unit/Types");
const CanUpgradeHere_1 = require("@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere");
const gold_1 = require("@civ-clone/base-unit-action-upgrade/lib/gold");
const isHuman_1 = require("../../../difficulty/isHuman");
const UpgradeCost_1 = require("@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost");
const upgradeTargets_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeTargets");
/** How much a city with units to re-arm wants Barracks: as much as a Temple, and the most the shared computer players let
 *  Barracks count for, however many there are. */
exports.REARM = 1.5;
/** Whether `city` has a unit its player could make a better one of, had it Barracks, with the gold they can spare. */
const mayRearm = (city, game) => {
    var _a, _b;
    const player = city.player(), cities = game.cities.getByPlayer(player), gold = ((_b = (_a = (0, gold_1.goldOf)(game.playerTreasuries, player)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0) -
        growth_1.RESERVE -
        growth_1.RESERVE_PER_CITY * cities.length;
    return (gold > 0 &&
        // One city at a time, as they all count the same gold.
        !cities.some((other) => {
            var _a;
            return other !== city &&
                ((_a = game.cityBuilds.getByCity(other).building()) === null || _a === void 0 ? void 0 : _a.item()) ===
                    CityImprovements_1.Barracks;
        }) &&
        game.units.getByTile(city.tile()).some((unit) => {
            if (unit.player() !== player ||
                !(unit instanceof Types_1.Land) ||
                // A Wonder does for it what Barracks would.
                (0, CanUpgradeHere_1.canUpgradeHere)(unit, unit.tile(), game.rules)) {
                return false;
            }
            const Target = (0, upgradeTargets_1.upgradeTargetOf)(unit, game.rules), cost = Target === null ? null : (0, UpgradeCost_1.upgradeCost)(unit, Target, game.rules);
            return cost !== null && cost <= gold;
        }));
};
exports.mayRearm = mayRearm;
/**
 * A computer player with gold to spare builds Barracks where those who hold a city are out of date, as nobody upgrades a
 *  unit without. A person's city that chooses for itself doesn't: what they do with their gold is up to them.
 */
const getRules = (game) => [
    new BuildPriority_1.default('civ3-computer-player:city/build-priority/barracks-to-rearm', new Criterion_1.default((cityBuild, item) => item === CityImprovements_1.Barracks && !(0, isHuman_1.default)(cityBuild.city().player(), game.clients)), new Effect_1.default((cityBuild) => (0, exports.mayRearm)(cityBuild.city(), game) ? exports.REARM : 0)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=rearm.js.map