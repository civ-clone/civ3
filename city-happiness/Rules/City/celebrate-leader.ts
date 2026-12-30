import {
  calculateCitizenState,
  citizenSummary,
} from '../../lib/calculateCitizenState';
import CelebrateLeader from '@civ-clone/core-city-happiness/Rules/CelebrateLeader';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Food } from '../../../city/Yields';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** The smallest city that celebrates. */
export const CELEBRATING_SIZE = 6;

/** "We Love the King Day": nobody unhappy, at least as many happy as content, and nobody going hungry. */
export const getRules = ({
  cityGrowth,
  specialists,
}: Pick<Game, 'cityGrowth' | 'specialists'>): CelebrateLeader[] => [
  new CelebrateLeader(
    'civ3-city-happiness:city/celebrate-leader',
    new Criterion(
      (city: City): boolean =>
        cityGrowth.getByCity(city).size() >= CELEBRATING_SIZE
    ),
    new Effect((city: City, yields: Yield[] = city.yields()): boolean => {
      const [unhappy, content, happy] = citizenSummary(
        calculateCitizenState(cityGrowth.getByCity(city), yields, specialists)
      );

      return (
        unhappy === 0 && happy >= content && reduceYield(yields, Food) >= 0
      );
    })
  ),
];

export default getRules;
