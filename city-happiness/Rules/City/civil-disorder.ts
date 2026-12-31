import { MoodsGame, moodsOf } from '../../lib/moods';
import { citizenSummary } from '../../lib/calculateCitizenState';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Effect from '@civ-clone/core-rule/Effect';
import Yield from '@civ-clone/core-yield/Yield';

export const getRules = (game: MoodsGame): CivilDisorder[] => [
  new CivilDisorder(
    'civ3-city-happiness:city/civil-disorder',
    new Effect((city: City, yields: Yield[] = city.yields()): boolean => {
      const [unhappy, , happy] = citizenSummary(moodsOf(city, yields, game));

      return unhappy > happy;
    })
  ),
];

export default getRules;
