import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isEnemy from '../../bombard/lib/enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';

/** Whether an enemy of `player`'s that they know of, or the barbarians, are on `tile` or next to it: no place to send workers to. */
export const isDangerous = (
  player: Player,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'rules' | 'units'>
): boolean =>
  [tile, ...tile.getNeighbours()].some((near) =>
    game.units
      .getByTile(near)
      .some(
        (unit: Unit) =>
          isEnemy(player, unit.player(), game) &&
          isSeenBy(unit, player, game.rules)
      )
  );

export default isDangerous;
