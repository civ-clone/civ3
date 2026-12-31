import Action from '@civ-clone/core-unit/Action';
import { Barricade } from '../../../world/TileImprovements';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../../unit/Types';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { builderOn } from '../../lib/structures';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isEnemy from '../../../bombard/lib/enemies';

/**
 * A Barricade stops the land units of whoever is at war with those whose land it is in, or whose colony it is on, whether
 *  or not anybody is there.
 */
export const getRules = (game: Game): Moved[] => [
  new Moved(
    'civ3-structures:unit/moved/barricade-stops',
    new Low(),
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        unit instanceof Land &&
        action.from() !== action.to() &&
        unit.tile() === action.to()
    ),
    new Criterion((unit: Unit, action: Action): boolean => {
      const holder = holderOf(action.to()) ?? builderOn(action.to(), game);

      return (
        holder !== null &&
        isEnemy(unit.player(), holder, game) &&
        game.tileImprovements
          .getByTile(action.to())
          .some((improvement) => improvement instanceof Barricade)
      );
    }),
    new Effect((unit: Unit): void => {
      unit.moves().set(0);
    })
  ),
];

export default getRules;
