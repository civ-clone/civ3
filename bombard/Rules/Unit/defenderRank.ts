import Criterion from '@civ-clone/core-rule/Criterion';
import DefenderRank from '@civ-clone/core-unit/Rules/DefenderRank';
import Effect from '@civ-clone/core-rule/Effect';
import Unit from '@civ-clone/core-unit/Unit';
import { aimOf } from '../../lib/stealth';

export const getRules = (): DefenderRank[] => [
  // Whoever a stealth attack picked defends. Otherwise the best of them does, as with no rule at all.
  new DefenderRank(
    'civ3-bombard:unit/defender-rank/picked',
    new Criterion(
      (attacker: Unit, candidate: Unit): boolean =>
        aimOf(attacker) === candidate
    ),
    new Effect((): number => Infinity)
  ),
];

export default getRules;
