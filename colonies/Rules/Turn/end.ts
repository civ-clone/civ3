import Colony from '../../Colony';
import Effect from '@civ-clone/core-rule/Effect';
import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { worthAColony } from '../../lib/colonies';

/**
 * A colony is given up once somebody's borders have reached it, as what is there is theirs, once there is nothing left to
 *  work there, or once whoever had it is out of the game.
 */
export const getRules = (
  game: Pick<
    Game,
    'engine' | 'players' | 'rules' | 'terrainFeatures' | 'tileImprovements'
  >
): End[] => [
  new End(
    'civ3-colonies:turn/end/given-up',
    new Effect((): void =>
      game.tileImprovements
        .filter(
          (improvement) =>
            improvement instanceof Colony &&
            (holderOf(improvement.tile()) !== null ||
              !worthAColony(improvement.tile(), game) ||
              !game.players.includes(improvement.player()))
        )
        .forEach((colony): void => {
          game.rules.process(Removed, colony.tile(), colony);
          game.engine.emit('colony:given-up', colony, holderOf(colony.tile()));
        })
    )
  ),
];

export default getRules;
