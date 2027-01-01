import { Attack, SneakAttack } from '../../Actions';
import { BattlesGame, attacks, wins } from '../../lib/battles';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import hasAbility from '../../lib/abilities';
import { Low } from '@civ-clone/core-rule/Priorities';
import { forgetFound } from '../../lib/unseen';

/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
export const mayAttackAgain = (
  unit: Unit,
  game: BattlesGame & Pick<Game, 'extension'>
): boolean => hasAbility(unit, 'blitz', game) || attacks.of(unit, game) === 0;

export const getRules = (game: BattlesGame): (Destroyed | Moved)[] => [
  new Moved(
    'civ3-unit:unit/moved/attacked',
    new High(),
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        action instanceof Attack || action instanceof SneakAttack
    ),
    new Effect((unit: Unit): void => {
      // One that died of it is asked nothing again.
      if (!unit.destroyed()) {
        attacks.add(unit, game);
      }
    })
  ),
  new Destroyed(
    'civ3-unit:unit/destroyed/forget-battles',
    new Effect((unit: Unit): void => {
      attacks.forget(unit, game);
      wins.forget(unit, game);
    })
  ),
  // After they're announced, as whoever hears of it asks who knew it was there.
  new Moved(
    'civ3-unit:unit/moved/forget-found',
    new Low(),
    new Criterion(
      (unit: Unit, action: Action): boolean => unit.tile() !== action.from()
    ),
    new Effect((unit: Unit): void => forgetFound(unit, game))
  ),
  new Destroyed(
    'civ3-unit:unit/destroyed/forget-found',
    new Low(),
    new Effect((unit: Unit): void => forgetFound(unit, game))
  ),
];

export default getRules;
