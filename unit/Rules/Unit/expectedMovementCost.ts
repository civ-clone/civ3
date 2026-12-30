import Effect from '@civ-clone/core-rule/Effect';
import ExpectedMovementCost from '@civ-clone/core-world-path/Rules/ExpectedMovementCost';
import Unit from '@civ-clone/core-unit/Unit';

/** A step that costs more than a turn's moves takes the turn and no longer, for planning a route. */
export const getRules = (): ExpectedMovementCost[] => [
  new ExpectedMovementCost(
    'civ3-unit:unit/expected-movement-cost/one-turn',
    new Effect((unit: Unit, cost: number, movement: number): number =>
      Math.min(cost, Math.max(movement, 0) || cost)
    )
  ),
];

export default getRules;
