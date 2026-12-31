import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export type RansackGame = Pick<
  Game,
  'cities' | 'cityBuilds' | 'cityGrowth' | 'engine' | 'playerTreasuries' | 'rng'
>;
/**
 * Barbarians who get into `city` don't keep it. They make off with the city's share of its player's gold, or wreck what it
 *  was building, by chance where there are both. The sources say no more than that: the share is what a civilization
 *  would plunder by taking it.
 */
export declare const ransack: (
  city: City,
  barbarians: Player,
  game: RansackGame
) => void;
export default ransack;
