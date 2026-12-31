import Created from '@civ-clone/core-city-improvement/Rules/Created';
import { Game } from '@civ-clone/core-game';
/** The year a building was built is kept for one that makes culture. */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'year'>
) => Created[];
export default getRules;
