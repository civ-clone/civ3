"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.SOLD_FOR = exports.soldOn = exports.SOLD = void 0;
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const sell_1 = require("@civ-clone/base-treasury/lib/sell");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const Sell_1 = require("@civ-clone/core-treasury/Rules/Sell");
const Sold_1 = require("@civ-clone/core-treasury/Rules/Sold");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const SpendCost_1 = require("@civ-clone/core-treasury/SpendCost");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
/**
 * Recorded in the save on a city that has sold a building, with the turn it sold on, so a game loaded mid-turn still
 *  refuses a second sale that turn. It is a status, not a debt: no handler is registered for it, and it's never
 *  discharged. The city's next sale replaces it and its destruction removes it. It stays with a city that changes hands.
 */
exports.SOLD = 'civ3-treasury:sold';
/** The turn `city` last sold an improvement on, from its record, or `null` if it hasn't. */
const soldOn = (city, pendingEffects = core_pending_effect_1.instance) => (0, sell_1.soldOn)(city, exports.SOLD, pendingEffects);
exports.soldOn = soldOn;
/** What a building sells for, of its cost: no source has the number, so it is what disbanding a unit gives in shields. */
exports.SOLD_FOR = 1 / 4;
/** One building a city a turn, and never a Wonder. */
const getRules = (ruleRegistry = RuleRegistry_1.instance, turn = Turn_1.instance, pendingEffects = core_pending_effect_1.instance) => [
    new Sell_1.default('civ3-treasury:city-improvement/sell/value', new Criterion_1.default((cityImprovement) => !(cityImprovement instanceof Wonder_1.default) &&
        !(cityImprovement instanceof SmallWonders_1.SmallWonder)), new Criterion_1.default((cityImprovement) => (0, exports.soldOn)(cityImprovement.city(), pendingEffects) !== turn.value()), new Effect_1.default((cityImprovement) => new SpendCost_1.default(Yields_1.Gold, Math.floor((0, sell_1.saleValue)(Yields_1.Gold, ruleRegistry)(cityImprovement).value() * exports.SOLD_FOR)))),
    // One record a city, replaced on each sale, so it never piles up.
    new Sold_1.default('civ3-treasury:city-improvement/sold/once-a-turn', new Effect_1.default((cityImprovement) => (0, sell_1.recordSale)(cityImprovement.city(), exports.SOLD, turn.value(), pendingEffects))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=sell.js.map