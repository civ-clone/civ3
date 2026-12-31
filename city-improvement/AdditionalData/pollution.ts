import { PollutionGame, pollution } from '../lib/pollution';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';

/** How much the city pollutes, so a renderer can show it without knowing the rule. */
export const getAdditionalData = (game: PollutionGame): AdditionalData[] => [
  new AdditionalData(City, 'pollution', (city: City): number =>
    pollution(city, game)
  ),
];

export default getAdditionalData;
