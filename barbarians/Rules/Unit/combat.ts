import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { STRENGTH_RULE } from '../../RuleIds';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { levelNumbers } from '../../../difficulty/level';

/** A person's units fight barbarians the better the easier the level. */
export const getRules = ({
  clients,
  difficulty,
}: Pick<Game, 'clients' | 'difficulty'>): Strength[] => [
  new Strength(
    STRENGTH_RULE,
    new Criterion(
      (attacker: Unit, defender: Unit): boolean =>
        isBarbarian(defender.player()) && isHuman(attacker.player(), clients)
    ),
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void =>
        attack.add(
          (attacker.attack().value() *
            levelNumbers(difficulty).barbarianBonus) /
            100,
          'Difficulty'
        )
    )
  ),
];

export default getRules;
