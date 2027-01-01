import { canJump, hasAirport, helicopterFor } from '../../lib/drops';
import Action from '@civ-clone/core-unit/Rules/Action';
import { Airlift } from '@civ-clone/base-unit-action-airlift/Airlift';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { ArmyUnit, Workers } from '../../../unit/Units';
import { Land } from '../../../unit/Types';
import { Paradrop } from '@civ-clone/base-unit-action-paradrop/Paradrop';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import airliftCriteria from '@civ-clone/base-unit-action-airlift/lib/criteria';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isLandUnitAtSea } from '@civ-clone/base-unit-orders/sleepAboard';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import isEnemy from '../../../bombard/lib/enemies';
import paradropCriteria from '@civ-clone/base-unit-action-paradrop/lib/criteria';
import { unitEntry } from '../../../unit/unitTable';
import stepsBetween from '../../../unit/lib/steps';

/** Whether an Airport can fly `unit` anywhere: what fights on land, and Workers. Not an army, nor guns. */
const fitsAircraft = (unit: Unit): boolean =>
  unit instanceof Workers ||
  (unit instanceof Land &&
    !(unit instanceof ArmyUnit) &&
    (unitEntry(unit)?.attack ?? unit.attack().value()) > 0);

export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-airborne:unit/action/airlift',
    ...airliftCriteria(
      {
        cityRegistry: game.cities,
        pendingEffectRegistry: game.pendingEffects,
        turn: game.turn,
      },
      {
        canAirlift: (unit: Unit): boolean =>
          fitsAircraft(unit) && !isLandUnitAtSea(unit),
        canAirliftFrom: (city): boolean => hasAirport(city, game),
      }
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
        new Airlift(
          from,
          to,
          unit,
          game.rules,
          game.cities,
          game.pendingEffects,
          game.turn
        )
    )
  ),
  new Action(
    'civ3-airborne:unit/action/paradrop',
    ...paradropCriteria(
      {
        unitImprovementRegistry: game.unitImprovements,
        unitRegistry: game.units,
      },
      {
        canParadrop: (unit: Unit): boolean => unit instanceof Land,
        canDropFrom: (): boolean => true,
        range: Infinity,
        distance: stepsBetween,
      }
    ),
    // Not where no unit may go at all, as onto an add-on's natural wonder.
    canEnterCriterion(game.rules),
    // Not onto a city, and not onto the land of somebody they aren't at war with.
    new Criterion(
      (unit: Unit, to: Tile): boolean => game.cities.getByTile(to) === null
    ),
    new Criterion((unit: Unit, to: Tile): boolean => {
      const holder = holderOf(to);

      return (
        holder === null ||
        holder === unit.player() ||
        isEnemy(unit.player(), holder, game)
      );
    }),
    // By its own means, or a Helicopter's.
    new Criterion((unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => {
      const distance = stepsBetween(from, to);

      return (
        canJump(unit, from, distance, game) ||
        helicopterFor(unit, from, distance, game) !== null
      );
    }),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
        new Paradrop(
          from,
          to,
          unit,
          game.rules,
          game.cities,
          game.unitImprovements
        )
    )
  ),
];

export default getRules;
