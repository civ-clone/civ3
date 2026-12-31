import { CitizenState } from './calculateCitizenState';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
export type MoodsGame = Pick<Game, 'cityGrowth' | 'extension' | 'specialists'>;
/** The mood of each of a city's citizens at work. Those who resist have none that counts, and are left out. */
export declare const moodsOf: (
  city: City,
  yields: Yield[],
  game: MoodsGame
) => CitizenState[];
export default moodsOf;
