import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/** Only the city with the Military Academy builds armies, and only while its player has the cities for another. */
export declare const getRules: (game: Game) => Build[];
export default getRules;
