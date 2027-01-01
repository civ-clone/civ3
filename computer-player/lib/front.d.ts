import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Where the cities of those at war with `player` are, but for the barbarians. */
export declare const enemyCities: (
  player: Player,
  game: Pick<Game, 'cities' | 'interactions'>
) => Tile[];
/** `player`'s cities that somebody at `from` can get to by land. */
export declare const citiesByLand: (
  player: Player,
  from: Tile,
  { cities, landMasses }: Pick<Game, 'cities' | 'landMasses'>
) => City[];
/** How far, in tiles, `tile` is from the nearest of `cities`, or `Infinity` with none. */
export declare const nearest: (tile: Tile, cities: Tile[]) => number;
