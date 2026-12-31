import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** The part of its commerce and of its shields a city loses, from 0 to 1. */
export interface Losses {
  corruption: number;
  waste: number;
}
/** How many cities `player` can have before corruption grows faster. */
export declare const optimalCitiesFor: (player: Player, game: Game) => number;
/** What a city loses, from the numbers it depends on. Kept apart so it can be checked against worked examples. */
export declare const lossOf: ({
  distance,
  furthest,
  rank,
  optimal,
  helpers,
  limit,
}: {
  /** How far the city is from its nearest centre, with the government's and the road's factors in it. */
  distance: number;
  /** The most that can count. */
  furthest: number;
  rank: number;
  optimal: number;
  helpers: number;
  limit: number;
}) => number;
/**
 * What `city` loses of its commerce and shields: more the further it is from the Palace (or a small Wonder that works as
 *  one), and the more of the player's cities are nearer the capital than it. Communism shares it equally instead.
 *  A city celebrating wastes fewer shields, but loses as much commerce.
 */
export declare const lossesOf: (
  city: City,
  celebrating: boolean,
  game: Game
) => Losses;
/** How much of `made` is lost, `loss` of it, to the nearest whole one. At least 1 is always kept. */
export declare const lostOf: (made: number, loss: number) => number;
export default lossesOf;
