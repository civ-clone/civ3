import { MoodsGame, moodsOf } from '../../lib/moods';
import { citizenSummary } from '../../lib/calculateCitizenState';
import CelebrateLeader from '@civ-clone/core-city-happiness/Rules/CelebrateLeader';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Food } from '../../../city/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import resisting from '../../../culture/lib/resisting';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** The smallest city that celebrates. */
export const CELEBRATING_SIZE = 6;

/** "We Love the King Day": nobody unhappy, at least as many happy as content, and nobody going hungry. */
export const getRules = (game: MoodsGame): CelebrateLeader[] => [
  new CelebrateLeader(
    'civ3-city-happiness:city/celebrate-leader',
    new Criterion(
      (city: City): boolean =>
        game.cityGrowth.getByCity(city).size() >= CELEBRATING_SIZE &&
        resisting(city, game) === 0
    ),
    new Effect((city: City, yields: Yield[] = city.yields()): boolean => {
      const [unhappy, content, happy] = citizenSummary(
        moodsOf(city, yields, game)
      );

      return (
        unhappy === 0 && happy >= content && reduceYield(yields, Food) >= 0
      );
    })
  ),
];

export default getRules;
