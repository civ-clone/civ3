import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
/** An enemy that is no more ends it as a peace does. First, while it is still known who was at war with them. */
export declare const getRules: (
  game: Pick<Game, 'engine' | 'extension' | 'interactions'>
) => Defeated[];
export default getRules;
