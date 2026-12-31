import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How many of a city's people resist those who took it: they neither work, eat nor take sides. */
export declare const resisting: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
export default resisting;
