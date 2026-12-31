import { AGE_OF_SCIENCE_PERCENT, agesOfScience } from '../../AgeOfScience';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Research } from '../../../city/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** An age of science adds to the research of every city, of what it made before its buildings added theirs. */
export const getRules = (game: Pick<Game, 'extension'>): YieldModifier[] => [
  new YieldModifier(
    'civ3-leaders:city/yield-modifier/age-of-science',
    new Low(),
    new Criterion(
      (city: City): boolean =>
        game.extension(agesOfScience).getByPlayer(city.player()) !== null
    ),
    new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] => {
      const value = Math.floor(
        (reduceYield(base, Research as typeof Yield) * AGE_OF_SCIENCE_PERCENT) /
          100
      );

      return value > 0 ? [new Research(value, 'AgeOfScience')] : [];
    })
  ),
];

export default getRules;
