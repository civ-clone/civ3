import { MoodsGame } from '../../lib/moods';
import CelebrateLeader from '@civ-clone/core-city-happiness/Rules/CelebrateLeader';
/** The smallest city that celebrates. */
export declare const CELEBRATING_SIZE = 6;
/** "We Love the King Day": nobody unhappy, at least as many happy as content, and nobody going hungry. */
export declare const getRules: (game: MoodsGame) => CelebrateLeader[];
export default getRules;
