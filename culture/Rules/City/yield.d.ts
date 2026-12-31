import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/** How many years old a building is when it makes twice the culture. */
export declare const OLD = 1000;
export declare const cultureMade: (
  culture: number,
  builtIn: number,
  year: number
) => number;
/** What a city's owner has built there makes culture, twice as much once it is a thousand years old. */
export declare const getRules: (
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'cityImprovements'
    | 'extension'
    | 'playerGovernments'
    | 'year'
  >
) => CityYield[];
export default getRules;
