import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isEnemy from '../../bombard/lib/enemies';

/** Whether an enemy of `player`'s, or the barbarians, are on `tile` or next to it: no place to send workers to. */
export const isDangerous = (
  player: Player,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'units'>
): boolean =>
  [tile, ...tile.getNeighbours()].some((near) =>
    game.units
      .getByTile(near)
      .some((unit: Unit) => isEnemy(player, unit.player(), game))
  );

export default isDangerous;
