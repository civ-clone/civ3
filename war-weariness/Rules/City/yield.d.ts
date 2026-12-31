import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/** How many of a city's citizens its owner's wars make unhappy, or, fewer than none, happy. */
export declare const wearyIn: (city: City, game: Game) => number;
export declare const getRules: (game: Game) => CityYield[];
export default getRules;
