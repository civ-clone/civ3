import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export type NewCapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'extension' | 'units'
>;
/** What each citizen of its owner's own nationality counts for, where a foreign one counts for 1. */
export declare const OWN_CITIZEN = 3;
/** How near another of the player's cities is, in tiles along either axis, to count. */
export declare const NEIGHBOURS_WITHIN = 8;
/**
 * How much of a centre `city` is for its player: 3 for each citizen of its own nationality and 1 for each other, 1 for each
 *  of its military units, and 1, 2 or 3 for each other town, city or metropolis of theirs near by. CivFanatics' "Free
 *  Palace Jump" worked it out from tests of a capital razed or abandoned; one taken is thought to go by the same.
 */
export declare const centrality: (city: City, game: NewCapitalGame) => number;
/** The city `player`'s Palace goes to once `lost`, their capital, is gone: the one that is most of a centre, and the oldest of any as good. */
export declare const newCapital: (
  player: Player,
  game: NewCapitalGame,
  lost?: City | null
) => City | null;
