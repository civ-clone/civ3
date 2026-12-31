import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { Game } from '@civ-clone/core-game';
/** Parts need the player's own Apollo Programme, and a ship that is still being built and hasn't the part yet. */
export declare const getRules: (
  game: Pick<Game, 'cityImprovements' | 'spaceships'>
) => Build[];
export default getRules;
