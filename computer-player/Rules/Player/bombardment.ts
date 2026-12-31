import Bombardment from '../../Strategies/Bombardment';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';

/** What bombards is given its orders before anything asks whether it should move or fight. */
export const getRules = (): PriorityRule[] => [
  new PriorityRule(
    'civ3-computer-player:strategy/priority/bombardment',
    new Criterion(
      (action: PlayerAction, strategy: Strategy): boolean =>
        strategy instanceof Bombardment
    ),
    new Effect((): Priority => new Priority(1000))
  ),
];

export default getRules;
