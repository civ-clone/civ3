import Colony from '../../Colony';
import Effect from '@civ-clone/core-rule/Effect';
import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/** A colony is given up once somebody's borders have reached it: what is there is theirs. */
export const getRules = (
  game: Pick<Game, 'engine' | 'rules' | 'tileImprovements'>
): End[] => [
  new End(
    'civ3-colonies:turn/end/given-up',
    new Effect((): void =>
      game.tileImprovements
        .filter(
          (improvement) =>
            improvement instanceof Colony &&
            holderOf(improvement.tile()) !== null
        )
        .forEach((colony): void => {
          game.rules.process(Removed, colony.tile(), colony);
          game.engine.emit('colony:given-up', colony, holderOf(colony.tile()));
        })
    )
  ),
];

export default getRules;
