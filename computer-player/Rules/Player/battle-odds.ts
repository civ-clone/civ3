import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import BattleOdds from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Unit from '@civ-clone/core-unit/Unit';
import { battleOdds } from '../../../unit/lib/rounds';
import { hidesNationality } from '../../../unit/lib/nationality';
import isEnemy from '../../../bombard/lib/enemies';

/**
 * How a computer player sees a battle: the odds this game's rounds give, whatever moves the attacker has left. The shared ones are
 *  Civilization II's, and go by a firepower that nothing has here, so they'd be none at all.
 */
export const getRules = (game: Pick<Game, 'interactions'>): BattleOdds[] => [
  new BattleOdds(
    'civ3-computer-player:unit/battle-odds/at-peace',
    new High(),
    // A Privateer could, with nobody the wiser, but the shared computer players don't weigh whom they'd wrong. Ours.
    new Criterion(
      (attacker: Unit, defender: Unit): boolean =>
        hidesNationality(attacker) &&
        !isEnemy(attacker.player(), defender.player(), game)
    ),
    new Effect((): number => 0)
  ),
  new BattleOdds(
    'civ3-computer-player:unit/battle-odds/rounds',
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): number =>
        battleOdds(
          { strength: attack.value(), hitPoints: attacker.hitPoints()[0] },
          { strength: defence.value(), hitPoints: defender.hitPoints()[0] }
        )
    )
  ),
];

export default getRules;
