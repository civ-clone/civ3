"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.EMPTY_BOX = exports.GOLD_A_SHIELD = void 0;
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Spend_1 = require("@civ-clone/core-treasury/Rules/Spend");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const cityStatus_1 = require("../../../city-happiness/lib/cityStatus");
const resisting_1 = require("../../../culture/lib/resisting");
const governmentOf_1 = require("../../../government/lib/governmentOf");
/** What each shield still missing costs, and how many times that while there are none in the box. */
exports.GOLD_A_SHIELD = 4;
exports.EMPTY_BOX = 2;
/**
 * Hurrying what a city builds with gold, under a government that does so: a unit or a building, never a Wonder of either
 *  kind or a part of the spaceship, and never in a city in disorder or one where anybody resists.
 */
const getRules = (game) => [
    new Spend_1.default('civ3-treasury:city/spend/hurry', new Criterion_1.default((cityBuild) => (0, buy_1.isBuying)(cityBuild, Unit_1.default) ||
        ((0, buy_1.isBuying)(cityBuild, CityImprovement_1.default) &&
            !(0, buy_1.isBuying)(cityBuild, Wonder_1.default) &&
            !(0, buy_1.isBuying)(cityBuild, SmallWonders_1.SmallWonder))), new Criterion_1.default((cityBuild) => (0, governmentOf_1.default)(cityBuild.city().player(), game).hurriesWith === 'gold' &&
        (0, cityStatus_1.civilDisorder)(cityBuild.city(), game.pendingEffects) === null &&
        (0, resisting_1.default)(cityBuild.city(), game) === 0), new Effect_1.default((0, buy_1.buyCost)(Yields_1.Gold, (0, buy_1.linearBuyCost)(exports.GOLD_A_SHIELD), exports.EMPTY_BOX))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spend.js.map