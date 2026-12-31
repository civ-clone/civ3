import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/**
 * How many of `city`'s citizens are unhappy as its owner is at war with their own people. No source has the number, so
 *  that it is each of them is mine. Those who resist have no mood.
 */
export declare const homesickIn: (
  city: City,
  game: Pick<Game, 'extension' | 'interactions'>
) => number;
export declare const getRules: (
  game: Pick<Game, 'extension' | 'interactions'>
) => CityYield[];
export default getRules;
