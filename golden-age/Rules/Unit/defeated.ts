import { OWN_UNIT, startTheirs, stillToCome } from '../../lib/only';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';
import { unitEntry } from '../../../unit/unitTable';

/** A civilization's own unit's first win over another civilization starts its golden age. */
export const getRules = (game: Game): Defeated[] => [
  new Defeated(
    'civ3-golden-age:unit/defeated/golden-age',
    new Criterion(
      (loser: Unit, winner: Unit | null, action?: Action): boolean =>
        winner instanceof Unit &&
        isBattle(loser, winner, action) &&
        !isBarbarian(loser.player()) &&
        unitEntry(winner.constructor as typeof Unit)?.civilization ===
          winner.player().civilization()?.constructor &&
        stillToCome(winner.player(), game)
    ),
    new Effect((loser: Unit, winner: Unit): void =>
      startTheirs(winner.player(), OWN_UNIT, game)
    )
  ),
];

export default getRules;
