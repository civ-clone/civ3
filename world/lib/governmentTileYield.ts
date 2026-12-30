import governmentTable from '../../government/governmentTable';
import { Food, Production, Trade } from '../Yields';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import Yield from '@civ-clone/core-yield/Yield';
import tilePenalty, {
  TilePenalty,
} from '@civ-clone/base-government-tile-penalty/lib/tilePenalty';
import baseTradeBonus, {
  TradeBonus,
} from '@civ-clone/base-government-trade-bonus/lib/tradeBonus';

// The providers of the yields the government's steps add to a tile, so a city can tell them from the tile's own.
export const DESPOTISM_PENALTY = 'civ3-world:despotism-penalty';
export const TRADE_BONUS = 'civ3-world:trade-bonus';

export const governmentTileYieldTypes: (typeof Yield)[] = [
  Food,
  Production,
  Trade,
];

/**
 * Step 1 of what the government does to one of a square's yields, after the railroad : under Anarchy and Despotism, a yield
 *  of more than 2 loses 1, unless the city is celebrating.
 */
export const despotismPenalty: TilePenalty = tilePenalty(
  governmentTable
    .filter(({ tilePenalty }) => tilePenalty)
    .map(({ government }) => government),
  2,
  1
);

const withCommerceBonus = governmentTable
  .filter(({ commerceBonus }) => commerceBonus)
  .map(({ government }) => government);

/**
 * Step 2, on what step 1 left : trade, if there is any, gains 1 under The Republic and Democracy.
 */
export const tradeBonus: TradeBonus = baseTradeBonus(
  Trade,
  withCommerceBonus,
  withCommerceBonus,
  0,
  1
);

/**
 * Both steps, before pollution halves the result. `value` is the yield after the railroad. A tile's own yields are
 *  worked out for a city that isn't celebrating; a celebrating city adds the difference.
 */
export const governmentTileYield = (
  YieldType: typeof Yield,
  value: number,
  government: PlayerGovernment | null,
  celebrating: boolean = false
): number =>
  tradeBonus(
    YieldType,
    despotismPenalty(value, government, celebrating),
    government,
    celebrating
  );

export default governmentTileYield;
