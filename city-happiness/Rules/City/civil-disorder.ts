import {
  calculateCitizenState,
  citizenSummary,
} from '../../lib/calculateCitizenState';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';

export const getRules = ({
  cityGrowth,
  specialists,
}: Pick<Game, 'cityGrowth' | 'specialists'>): CivilDisorder[] => [
  new CivilDisorder(
    'civ3-city-happiness:city/civil-disorder',
    new Effect((city: City, yields: Yield[] = city.yields()): boolean => {
      const [unhappy, , happy] = citizenSummary(
        calculateCitizenState(cityGrowth.getByCity(city), yields, specialists)
      );

      return unhappy > happy;
    })
  ),
];

export default getRules;
