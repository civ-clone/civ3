import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
/** What a city's people held against one owner, they don't hold against the next. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => (Captured | Destroyed | Transferred)[];
export default getRules;
