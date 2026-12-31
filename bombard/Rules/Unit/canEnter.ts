import { Air } from '../../../unit/Types';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isAircraft } from '../../lib/aircraft';

/** Aircraft never move a tile at a time: they fly missions, and rebase. A missile is driven over land. */
export const getRules = (): CanEnter[] => [
  new CanEnter(
    'civ3-bombard:unit/can-enter/aircraft',
    new Criterion((unit: Unit): boolean => unit instanceof Air),
    new Effect(
      (unit: Unit, to: Tile): boolean => !isAircraft(unit) && to.isLand()
    )
  ),
];

export default getRules;
