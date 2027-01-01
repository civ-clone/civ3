import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * Has a tile that makes any of `YieldType` make one more, because of `provider`. What the government takes comes after,
 *  so where it takes one off anything over two, a tile that makes two is no better.
 */
export declare const makesOneMore: (
  YieldType: typeof Yield,
  provider: string,
  yields: Yield[],
  government: PlayerGovernment | null
) => void;
export default makesOneMore;
