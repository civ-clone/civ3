import { DESPOTISM_PENALTY, despotismPenalty } from './governmentTileYield';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * Has a tile that makes any of `YieldType` make one more, because of `provider`. What the government takes comes after,
 *  so where it takes one off anything over two, a tile that makes two is no better.
 */
export const makesOneMore = (
  YieldType: typeof Yield,
  provider: string,
  yields: Yield[],
  government: PlayerGovernment | null
): void => {
  const ofType = yields.filter((tileYield) => tileYield instanceof YieldType),
    made = ofType
      .flatMap((tileYield) => tileYield.values())
      .filter(([, by]) => by !== DESPOTISM_PENALTY)
      .reduce((total, [value]) => total + value, 0),
    now = ofType.reduce((total, tileYield) => total + tileYield.value(), 0);

  if (made < 1) {
    return;
  }

  yields.push(new YieldType(1, provider));

  const taken = now + 1 - despotismPenalty(made + 1, government);

  // Said apart, so that whatever makes one more after this counts this one too.
  if (taken > 0) {
    yields.push(new YieldType(-taken, DESPOTISM_PENALTY));
  }
};

export default makesOneMore;
