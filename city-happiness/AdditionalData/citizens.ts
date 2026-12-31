import { CitizenMood, citizenMood } from '../lib/calculateCitizenState';
import { MoodsGame, moodsOf } from '../lib/moods';
import { Happiness, Unhappiness } from '../Yields';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Yield from '@civ-clone/core-yield/Yield';

export type Citizens = {
  moods: CitizenMood[];
  causes: { yield: Yield; moods: CitizenMood[] }[];
};

/**
 * The mood of each of a city's working citizens, so a renderer can draw them without knowing the
 *  rule. `causes` has one entry per `Happiness` or `Unhappiness` yield, in order, with the moods
 * once that yield and the ones before it are applied, for a report that shows what each one changes.
 */
export const getAdditionalData = (game: MoodsGame): AdditionalData[] => [
  new AdditionalData(City, 'citizens', (city: City): Citizens => {
    const yields = city.yields(),
      causes = yields.filter(
        (cityYield) =>
          (cityYield instanceof Happiness ||
            cityYield instanceof Unhappiness) &&
          cityYield.value() !== 0
      ),
      moods = (yields: Yield[]): CitizenMood[] =>
        moodsOf(city, yields, game).map(citizenMood);

    return {
      moods: moods(yields),
      causes: causes.map((cityYield, index) => ({
        yield: cityYield,
        moods: moods(causes.slice(0, index + 1)),
      })),
    };
  }),
];

export default getAdditionalData;
