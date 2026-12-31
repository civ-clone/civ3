import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/** One citizen is unhappy for every citizen spent or drafted that is still remembered. */
export declare const getRules: (game: Game) => CityYield[];
export default getRules;
