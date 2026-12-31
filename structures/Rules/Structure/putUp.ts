import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Outpost } from '../../Structures';
import PutUp from '../PutUp';
import Structure from '../../Structure';
import { outpostSight } from '../../lib/structures';

/** An Outpost shows its player the land about it. */
export const getRules = (game: Pick<Game, 'playerWorlds'>): PutUp[] => [
  new PutUp(
    'civ3-structures:structure/put-up/outpost-sees',
    new Criterion(
      (structure: Structure): boolean => structure instanceof Outpost
    ),
    new Effect((structure: Structure): void =>
      game.playerWorlds
        .getByPlayer(structure.player())
        .register(
          ...structure
            .tile()
            .getSurroundingArea(outpostSight(structure.tile()))
            .entries()
        )
    )
  ),
];

export default getRules;
