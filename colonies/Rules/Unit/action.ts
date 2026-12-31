import Action from '@civ-clone/core-unit/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoundColony from '../../FoundColony';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../../unit/Units';
import { maySettle } from '../../lib/colonies';

export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-colonies:unit/action/found-colony',
    new Criterion((unit: Unit): boolean => unit instanceof Workers),
    new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => to === from
    ),
    new Criterion((unit: Unit): boolean => unit.moves().value() > 0),
    new Criterion((unit: Unit, to: Tile): boolean =>
      maySettle(unit.player(), to, game)
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
        new FoundColony(from, to, unit, game.rules)
    )
  ),
];

export default getRules;
