import { Action, hasMovesLeft } from '@civ-clone/core-unit/Rules/Action';
import { bombardRange, isAircraft } from '../../lib/aircraft';
import { inRange, targetsOn } from '../../lib/targets';
import AirSuperiority from '../../AirSuperiority';
import Bombard from '../../Bombard';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { canRebase } from '../../lib/bases';
import { canSee } from '../../lib/sight';
import carrierFor from '../../lib/carrier';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import { isNuclearTarget } from '../../lib/nuclear';
import Patrolling from '../../Patrolling';
import Rebase from '../../Rebase';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isLandUnitAtSea } from '../../../unit/lib/sleepAboard';
import { mayAttackAgain } from '../../../unit/Rules/Unit/attacks';
import { unitEntry } from '../../../unit/unitTable';

export const getRules = (game: Game): Action[] => {
  const ownCity = (unit: Unit, to: Tile): boolean =>
    game.cities.getByTile(to)?.player() === unit.player();

  return [
    new Action(
      'civ3-bombard:unit/action/bombard',
      new Criterion((unit: Unit): boolean => bombardRange(unit) > 0),
      hasMovesLeft,
      new Criterion((unit: Unit, to: Tile): boolean => inRange(unit, to)),
      new Criterion((unit: Unit): boolean => mayAttackAgain(unit, game)),
      // Guns aboard a ship are cargo.
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
          !isLandUnitAtSea(unit, from)
      ),
      new Criterion(
        (unit: Unit, to: Tile): boolean => targetsOn(unit, to, game).length > 0
      ),
      // Nobody fires at what they can't see, or learns by asking that it is there.
      new Criterion((unit: Unit, to: Tile): boolean =>
        canSee(unit.player(), to, game)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new Bombard(from, to, unit, game.rules)
      )
    ),
    new Action(
      'civ3-bombard:unit/action/nuclear-attack',
      hasMovesLeft,
      new Criterion((unit: Unit, to: Tile): boolean =>
        isNuclearTarget(unit, to, game)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new NuclearAttack(from, to, unit, game.rules)
      )
    ),
    new Action(
      'civ3-bombard:unit/action/rebase',
      new Criterion((unit: Unit, to: Tile): boolean =>
        canRebase(unit, to, game)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new Rebase(
            from,
            to,
            unit,
            game.rules,
            ownCity(unit, to) ? null : carrierFor(unit, to, game),
            game.transports
          )
      )
    ),
    new Action(
      'civ3-bombard:unit/action/air-superiority',
      new Criterion(
        (unit: Unit): boolean =>
          isAircraft(unit) && (unitEntry(unit)?.attack ?? 0) > 0
      ),
      hasMovesLeft,
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => to === from
      ),
      new Criterion(
        (unit: Unit): boolean => !(unit.busy() instanceof Patrolling)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new AirSuperiority(from, to, unit, game.rules)
      )
    ),
  ];
};

export default getRules;
