import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { isAircraft } from '../../bombard/lib/aircraft';

/** Destroys what `player` has based on `tile`, which can be used no more, but for what a city there has room for. */
export const groundAircraft = (
  player: Player,
  tile: Tile,
  { cities, units }: Pick<Game, 'cities' | 'units'>
): void => {
  if (cities.getByTile(tile)?.player() === player) {
    return;
  }

  units
    .getByTile(tile)
    .filter(
      (unit) =>
        unit.player() === player && !unit.destroyed() && isAircraft(unit)
    )
    .forEach((unit) => unit.destroy());
};

export default groundAircraft;
