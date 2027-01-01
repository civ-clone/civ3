import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A civilization that loses its capital, or leaves it, loses its ship. Before the Palace is lost with the city. */
export declare const getRules: (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'spaceships' | 'turn'>
) => (Captured | Destroyed)[];
export default getRules;
