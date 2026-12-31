"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.toRearm = exports.REARM_MOST = exports.REARM = void 0;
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
/** How much a city wants Barracks for each unit there to re-arm, and at the most: about as much as a Temple. */
exports.REARM = 2;
exports.REARM_MOST = 6;
/** How many of the units in `city` its player could make better ones of, had it Barracks, with the gold they can spare. */
const toRearm = (city, game) => {
    var _a;
    const player = city.player(), treasury = (0, gold_1.goldOf)(game.playerTreasuries, player);
    let gold = ((_a = treasury === null || treasury === void 0 ? void 0 : treasury.value()) !== null && _a !== void 0 ? _a : 0) -
        growth_1.RESERVE -
        growth_1.RESERVE_PER_CITY * game.cities.getByPlayer(player).length;
    return game.units.getByTile(city.tile()).filter((unit) => {
        if (gold <= 0 ||
            unit.player() !== player ||
            !(unit instanceof Types_1.Land) ||
            // A Wonder does for it what Barracks would.
            (0, CanUpgradeHere_1.canUpgradeHere)(unit, unit.tile(), game.rules)) {
            return false;
        }
        const Target = (0, upgradeTargets_1.upgradeTargetOf)(unit, game.rules), cost = Target === null ? null : (0, UpgradeCost_1.upgradeCost)(unit, Target, game.rules);
        if (cost === null || cost > gold) {
            return false;
        }
        gold -= cost;
        return true;
    }).length;
};
exports.toRearm = toRearm;
/**
 * A computer player with gold to spare builds Barracks where those who hold a city are out of date, as nobody upgrades a
 *  unit without. A person's city that chooses for itself doesn't: what they do with their gold is up to them.
 */
const getRules = (game) => [
    new BuildPriority_1.default('civ3-computer-player:city/build-priority/barracks-to-rearm', new Criterion_1.default((cityBuild, item) => item === CityImprovements_1.Barracks && !(0, isHuman_1.default)(cityBuild.city().player(), game.clients)), new Effect_1.default((cityBuild) => Math.min(exports.REARM_MOST, exports.REARM * (0, exports.toRearm)(cityBuild.city(), game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=rearm.js.map