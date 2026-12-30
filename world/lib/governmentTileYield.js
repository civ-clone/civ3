"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.governmentTileYield = exports.tradeBonus = exports.despotismPenalty = exports.governmentTileYieldTypes = exports.TRADE_BONUS = exports.DESPOTISM_PENALTY = void 0;
const governmentTable_1 = require("../../government/governmentTable");
const Yields_1 = require("../Yields");
const tilePenalty_1 = require("@civ-clone/base-government-tile-penalty/lib/tilePenalty");
const tradeBonus_1 = require("@civ-clone/base-government-trade-bonus/lib/tradeBonus");
// The providers of the yields the government's steps add to a tile, so a city can tell them from the tile's own.
exports.DESPOTISM_PENALTY = 'civ3-world:despotism-penalty';
exports.TRADE_BONUS = 'civ3-world:trade-bonus';
exports.governmentTileYieldTypes = [
    Yields_1.Food,
    Yields_1.Production,
    Yields_1.Trade,
];
/**
 * Step 1 of what the government does to one of a square's yields, after the railroad : under Anarchy and Despotism, a yield
 *  of more than 2 loses 1, unless the city is celebrating.
 */
exports.despotismPenalty = (0, tilePenalty_1.default)(governmentTable_1.default
    .filter(({ tilePenalty }) => tilePenalty)
    .map(({ government }) => government), 2, 1);
const withCommerceBonus = governmentTable_1.default
    .filter(({ commerceBonus }) => commerceBonus)
    .map(({ government }) => government);
/**
 * Step 2, on what step 1 left : trade, if there is any, gains 1 under The Republic and Democracy.
 */
exports.tradeBonus = (0, tradeBonus_1.default)(Yields_1.Trade, withCommerceBonus, withCommerceBonus, 0, 1);
/**
 * Both steps, before pollution halves the result. `value` is the yield after the railroad. A tile's own yields are
 *  worked out for a city that isn't celebrating; a celebrating city adds the difference.
 */
const governmentTileYield = (YieldType, value, government, celebrating = false) => (0, exports.tradeBonus)(YieldType, (0, exports.despotismPenalty)(value, government, celebrating), government, celebrating);
exports.governmentTileYield = governmentTileYield;
exports.default = exports.governmentTileYield;
//# sourceMappingURL=governmentTileYield.js.map