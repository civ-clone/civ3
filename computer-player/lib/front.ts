import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isEnemy from '../../bombard/lib/enemies';

/** Where the cities of those at war with `player` are, but for the barbarians. */
export const enemyCities = (
  player: Player,
  game: Pick<Game, 'cities' | 'interactions'>
): Tile[] =>
  game.cities
    .filter(
      (city) =>
        !city.destroyed() &&
        !isBarbarian(city.player()) &&
        isEnemy(player, city.player(), game)
    )
    .map((city) => city.tile());

/** `player`'s cities that somebody at `from` can get to by land. */
export const citiesByLand = (
  player: Player,
  from: Tile,
  { cities, landMasses }: Pick<Game, 'cities' | 'landMasses'>
): City[] => {
  const land = landMasses.getByTile(from);

  return cities
    .getByPlayer(player)
    .filter(
      (city) =>
        !city.destroyed() &&
        (city.tile() === from || (land?.hasTile(city.tile()) ?? false))
    );
};

/** How far, in tiles, `tile` is from the nearest of `cities`, or `Infinity` with none. */
export const nearest = (tile: Tile, cities: Tile[]): number =>
  Math.min(...cities.map((city) => tile.distanceFrom(city)), Infinity);
