import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
export declare const RESISTANCE = 'civ3-culture:resistance';
/** Of what a city makes, the share of those of its people who resist is lost: they work no tiles. The food
 *  of the city's own tile is there without them. */
export declare const getRules: (
  game: Pick<Game, 'cityGrowth' | 'extension'>
) => CityYield[];
export default getRules;
