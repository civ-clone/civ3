import {
  hasMovesFor,
  shortOfMovesFor,
  spendMoves,
} from '@civ-clone/base-unit-lifecycle/lib/validateMove';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';
import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';

/** What part of a step's cost a unit must have left to be sure of it: none, as any moves at all are enough. */
export const shortfallFactor = 0;

export const getRules = (): ValidateMove[] => [
  new ValidateMove(
    'civ3-unit:unit/validate-move/enough-moves',
    new Criterion(hasMovesFor),
    new Effect(spendMoves)
  ),

  // The last of its moves takes a unit onto any tile, whatever it costs.
  new ValidateMove(
    'civ3-unit:unit/validate-move/not-enough-moves',
    new Criterion(shortOfMovesFor),
    new Effect((unit: Unit): boolean => {
      const canMove = unit.moves().value() > 0;

      unit.moves().set(0);

      return canMove;
    })
  ),
];

export default getRules;
