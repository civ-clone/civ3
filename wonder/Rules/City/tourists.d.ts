import BuildingEntry from '../../../city-improvement/BuildingEntry';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/** The gold that those who come to see a Wonder bring each turn, by how many years old it is at least, oldest first. */
export declare const touristsByAge: [years: number, gold: number][];
export declare const touristGold: (age: number) => number;
/**
 * An old Wonder brings its city gold, more as it ages. Only those its owner built there count, as with the culture they
 *  make: a city that changes hands starts afresh.
 */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'extension' | 'year'>
) => CityYield[];
export default getRules;
