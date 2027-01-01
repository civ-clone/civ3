import { BuildingsGame } from '../../city-improvement/lib/buildings';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
/**
 * What makes a city's citizens content, and how many: its own buildings, which some Wonders double, and the Wonders its
 *  player has in other cities.
 */
export declare const contentIn: (
  city: City,
  game: Omit<BuildingsGame, 'cities'>
) => [source: CityImprovement, citizens: number][];
export default contentIn;
