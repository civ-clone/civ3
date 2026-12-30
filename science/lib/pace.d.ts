import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/**
 * How much of `amount` counts toward the advance being researched on `turn`: no more in a turn than a quarter of its
 *  cost, as nothing is learnt in fewer than four. What is beyond that is lost.
 */
export declare const withinPace: (
  playerResearch: PlayerResearch,
  amount: number,
  turn: number
) => number;
export default withinPace;
