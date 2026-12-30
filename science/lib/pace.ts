import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { MIN_TURNS } from './cost';

/** What each player's cities have added this turn: worked out within the turn, so there is nothing to save. */
const added = new WeakMap<PlayerResearch, { turn: number; amount: number }>();

/**
 * How much of `amount` counts toward the advance being researched on `turn`: no more in a turn than a quarter of its
 *  cost, as nothing is learnt in fewer than four. What is beyond that is lost.
 */
export const withinPace = (
  playerResearch: PlayerResearch,
  amount: number,
  turn: number
): number => {
  const cost = playerResearch.cost().value();

  if (!Number.isFinite(cost)) {
    return amount;
  }

  const sofar = added.get(playerResearch),
    already = sofar?.turn === turn ? sofar.amount : 0,
    counts = Math.max(
      0,
      Math.min(amount, Math.ceil(cost / MIN_TURNS) - already)
    );

  added.set(playerResearch, { turn, amount: already + counts });

  return counts;
};

export default withinPace;
