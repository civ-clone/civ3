import {
  RECONNAISSANCE_SIGHT,
  noteReconnaissance,
} from '../../lib/reconnaissance';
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
    new Effect((unit: Unit, tile: Tile, action: Reconnaissance): void => {
      const player = unit.player(),
        looked = getsThrough(unit, tile, action, game);

      if (looked) {
        noteReconnaissance(player, tile, game);
        game.playerWorlds
          .getByPlayer(player)
          .register(...tile.getSurroundingArea(RECONNAISSANCE_SIGHT).entries());
      }

      // Told of either way: one that didn't look was shot down, or turned back having fought its way out.
      game.engine.emit('unit:reconnoitred', unit, tile, looked);
    })
  ),
];

export default getRules;
