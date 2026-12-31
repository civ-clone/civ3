import { Airfield } from '../../Structures';
import Effect from '@civ-clone/core-rule/Effect';
import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Flight } from '../../../science/Advances';
import { Game } from '@civ-clone/core-game';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Structure from '../../Structure';
import groundAircraft from '../../lib/groundAircraft';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/**
 * A structure is lost once another civilization's borders have reached it, or once whoever had it is out of the game. An
 *  Airfield goes to that civilization instead, if it knows Flight, with nothing of its old owner's left there.
 */
export const getRules = (game: Game): End[] => [
  new End(
    'civ3-structures:turn/end/lost',
    new Effect((): void =>
      game.tileImprovements
        .filter((improvement) => improvement instanceof Structure)
        .forEach((improvement): void => {
          const structure = improvement as Structure,
            tile = structure.tile(),
            holder = holderOf(tile),
            loser = structure.player();

          if (
            (holder === null || holder === loser) &&
            game.players.includes(loser)
          ) {
            return;
          }

          if (
            structure instanceof Airfield &&
            holder !== null &&
            game.playerResearch.getByPlayer(holder).completed(Flight)
          ) {
            groundAircraft(loser, tile, game);
            structure.setPlayer(holder);
            game.engine.emit('structure:taken', structure, loser);
          } else {
            game.rules.process(Removed, tile, structure);
            game.engine.emit('structure:lost', structure, holder);
          }
        })
    )
  ),
];

export default getRules;
