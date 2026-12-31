import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import Yield from '@civ-clone/core-yield/Yield';
import { TilePenalty } from '@civ-clone/base-government-tile-penalty/lib/tilePenalty';
import { TradeBonus } from '@civ-clone/base-government-trade-bonus/lib/tradeBonus';
export declare const DESPOTISM_PENALTY = 'civ3-world:despotism-penalty';
export declare const TRADE_BONUS = 'civ3-world:trade-bonus';
export declare const governmentTileYieldTypes: (typeof Yield)[];
/**
 * Step 1 of what the government does to one of a square's yields, after the railroad : under Anarchy and Despotism, a yield
 *  of more than 2 loses 1, unless the city is celebrating.
 */
export declare const despotismPenalty: TilePenalty;
/**
 * Step 2, on what step 1 left : trade, if there is any, gains 1 under The Republic and Democracy.
 */
export declare const tradeBonus: TradeBonus;
/**
 * Both steps, before pollution halves the result. `value` is the yield after the railroad. A tile's own yields are
 *  worked out for a city that isn't celebrating; a celebrating city adds the difference.
 */
export declare const governmentTileYield: (
  YieldType: typeof Yield,
  value: number,
  government: PlayerGovernment | null,
  celebrating?: boolean
) => number;
export default governmentTileYield;
