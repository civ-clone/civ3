import { Move, SneakMove } from '../../Actions';
import Action from '@civ-clone/core-unit/Action';
import { Barricade } from '../../../world/TileImprovements';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../Types';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import mayUseRoutesOn from '../../lib/routes';
import stepOf from '@civ-clone/base-unit-action-rules/lib/stepOf';

/**
 * A Barricade ends the turn of a land unit that steps onto it, guarded or not, unless it is on its own player's land or that
 *  of somebody who lets it through. On nobody's land it is whose units are there already.
 */
export const getRules = (
  game: Pick<Game, 'extension' | 'tileImprovements' | 'units'>
): Moved[] => [
  new Moved(
    'civ3-unit:unit/moved/barricade',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        unit instanceof Land &&
        [Move, SneakMove].some((Step) => stepOf(action) instanceof Step) &&
        action.from() !== action.to() &&
        unit.tile() === action.to()
    ),
    new Criterion((unit: Unit): boolean =>
      game.tileImprovements
        .getByTile(unit.tile())
        .some((improvement) => improvement instanceof Barricade)
    ),
    new Criterion((unit: Unit): boolean =>
      holderOf(unit.tile()) === null
        ? !game.units
            .getByTile(unit.tile())
            .some((other) => other !== unit && other.player() === unit.player())
        : !mayUseRoutesOn(game, unit.player(), unit.tile())
    ),
    new Effect((unit: Unit): void => {
      unit.moves().set(0);
      unit.setActive(false);
    })
  ),
];

export default getRules;
