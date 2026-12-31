import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';
import defeatedRules from '@civ-clone/base-diplomacy/lib/rules/defeated';
import { hidesNationality } from '../../../unit/lib/nationality';
import { markFought } from '../../lib/warCall';

export const getRules = (
  dependencies: Dependencies,
  engine: Pick<Engine, 'emit'> = engineInstance
): Defeated[] => [
  new Defeated(
    'civ3-diplomacy:unit/defeated/fought',
    // Not by one that hides whose it is, which nobody can hold against anybody.
    new Criterion(
      (loser: Unit, winner: Unit | null): boolean =>
        !hidesNationality(loser) &&
        (winner === null || !hidesNationality(winner))
    ),
    new Effect((loser: Unit, winner: Unit): void =>
      markFought(dependencies, winner.player(), loser.player())
    )
  ),
  ...defeatedRules('civ3-diplomacy', dependencies, engine),
];

export default getRules;
