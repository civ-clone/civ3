import Bombardment from '../../Strategies/Bombardment';
import Guns from '../../Strategies/Guns';
import Leaders from '../../Strategies/Leaders';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';

/** What bombards, and what leads or joins an army, is given its orders before anything asks whether it should move or fight. */
export const getRules = (): PriorityRule[] => [
  new PriorityRule(
    'civ3-computer-player:strategy/priority/bombardment',
    new Criterion(
      (action: PlayerAction, strategy: Strategy): boolean =>
        strategy instanceof Bombardment || strategy instanceof Leaders
    ),
    new Effect((): Priority => new Priority(1000))
  ),
  // Once it has nobody to fire on, and still before the rest.
  new PriorityRule(
    'civ3-computer-player:strategy/priority/guns',
    new Criterion(
      (action: PlayerAction, strategy: Strategy): boolean =>
        strategy instanceof Guns
    ),
    new Effect((): Priority => new Priority(1001))
  ),
];

export default getRules;
