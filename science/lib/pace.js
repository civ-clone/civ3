'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.withinPace = void 0;
const cost_1 = require('./cost');
/** What each player's cities have added this turn: worked out within the turn, so there is nothing to save. */
const added = new WeakMap();
/**
 * How much of `amount` counts toward the advance being researched on `turn`: no more in a turn than a quarter of its
 *  cost, as nothing is learnt in fewer than four. What is beyond that is lost.
 */
const withinPace = (playerResearch, amount, turn) => {
  const cost = playerResearch.cost().value();
  if (!Number.isFinite(cost)) {
    return amount;
  }
  const sofar = added.get(playerResearch),
    already =
      (sofar === null || sofar === void 0 ? void 0 : sofar.turn) === turn
        ? sofar.amount
        : 0,
    counts = Math.max(
      0,
      Math.min(amount, Math.ceil(cost / cost_1.MIN_TURNS) - already)
    );
  added.set(playerResearch, { turn, amount: already + counts });
  return counts;
};
exports.withinPace = withinPace;
exports.default = exports.withinPace;
//# sourceMappingURL=pace.js.map
