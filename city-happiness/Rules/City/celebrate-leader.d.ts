import CelebrateLeader from '@civ-clone/core-city-happiness/Rules/CelebrateLeader';
import { Game } from '@civ-clone/core-game';
/** The smallest city that celebrates. */
export declare const CELEBRATING_SIZE = 6;
/** "We Love the King Day": nobody unhappy, at least as many happy as content, and nobody going hungry. */
export declare const getRules: ({
  cityGrowth,
  specialists,
}: Pick<Game, 'cityGrowth' | 'specialists'>) => CelebrateLeader[];
export default getRules;
