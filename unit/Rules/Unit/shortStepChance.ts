import Effect from '@civ-clone/core-rule/Effect';
import ShortStepChance from '@civ-clone/core-world-path/Rules/ShortStepChance';

/** A unit with any moves left is sure of its step, for estimating a route's turns. */
export const getRules = (): ShortStepChance[] => [
  new ShortStepChance(
    'civ3-unit:unit/short-step-chance/certain',
    new Effect((): number => 1)
  ),
];

export default getRules;
