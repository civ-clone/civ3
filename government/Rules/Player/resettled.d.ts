import Changed from '@civ-clone/core-government/Rules/Changed';
import { Game } from '@civ-clone/core-game';
/** How many people a town, a city and a metropolis each lose. */
export declare const RESETTLED: number[];
/** As Fascism begins, each city loses people, but never its last. */
export declare const getRules: (
  game: Pick<Game, 'cities' | 'cityGrowth' | 'engine'>
) => Changed[];
export default getRules;
