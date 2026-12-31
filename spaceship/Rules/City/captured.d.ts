import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
/** A civilization that loses its capital loses its ship. Before the Palace is lost with the city. */
export declare const getRules: (
  game: Pick<Game, 'cityImprovements' | 'spaceships'>
) => Captured[];
export default getRules;
