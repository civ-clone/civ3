import {
  RECONNAISSANCE_SIGHT,
  noteReconnaissance,
} from '../../lib/reconnaissance';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Reconnaissance from '../../Reconnaissance';
import Reconnoitred from '../Reconnoitred';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import getsThrough from '../../lib/airDefence';

/** What is met on the way is met as on the way to bomb, so not everybody who looks comes back. */
export const getRules = (game: Game): Reconnoitred[] => [
  new Reconnoitred(
    'civ3-bombard:unit/reconnoitred/look',
    new Criterion((unit: Unit, tile: Tile, action: Reconnaissance): boolean =>
      getsThrough(unit, tile, action, game)
    ),
    new Effect((unit: Unit, tile: Tile): void => {
      const player = unit.player();

      noteReconnaissance(player, tile, game);
      game.playerWorlds
        .getByPlayer(player)
        .register(...tile.getSurroundingArea(RECONNAISSANCE_SIGHT).entries());
      game.engine.emit('unit:reconnoitred', unit, tile);
    })
  ),
];

export default getRules;
