import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Fortress } from '../../../world/TileImprovements';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../Types';
import { Move, SneakMove } from '../../Actions';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { counted } from '../../lib/battles';
import { defenceBonuses } from './strength';
import isEnemy from '../../../bombard/lib/enemies';
import { isLandUnitAtSea } from '../../lib/sleepAboard';
import { roundChance } from '../../lib/rounds';
import { unitEntry } from '../../unitTable';

/** How often each unit has fired on somebody passing this turn. */
export const zoneShots = counted('zone-shots');

/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last.
 */
export const getRules = (game: Game): Moved[] => {
  const controls = (unit: Unit): boolean =>
    unit instanceof Land &&
    // Not from a ship's hold.
    !isLandUnitAtSea(unit) &&
    unit.attack().value() > 0 &&
    (unitEntry(unit)?.abilities?.includes('controlsZone') ||
      game.tileImprovements
        .getByTile(unit.tile())
        .some((improvement) => improvement instanceof Fortress));

  return [
    new Moved(
      'civ3-unit:unit/moved/zone-shots',
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          unit instanceof Land &&
          !unit.destroyed() &&
          // Nor at one in a ship's hold as it sails by.
          !isLandUnitAtSea(unit) &&
          (action instanceof Move || action instanceof SneakMove) &&
          action.from() !== action.to()
      ),
      new Effect((unit: Unit, action: Action): void => {
        const beside = new Set(action.from().getNeighbours());

        action
          .to()
          .getNeighbours()
          .filter((tile) => beside.has(tile))
          .flatMap((tile) => game.units.getByTile(tile))
          .filter(
            (other: Unit): boolean =>
              isEnemy(other.player(), unit.player(), game) &&
              controls(other) &&
              zoneShots.of(other, game) === 0
          )
          .forEach((other: Unit): void => {
            if (unit.hitPoints()[0] <= 1) {
              return;
            }

            zoneShots.add(other, game);

            const defence =
              unit.defence().value() *
              (1 +
                defenceBonuses(unit, other, game).reduce(
                  (total, [, percent]) => total + percent,
                  0
                ) /
                  100);

            if (game.rng() < roundChance(other.attack().value(), defence)) {
              unit.setDamage(unit.damage() + 1);
              game.engine.emit('unit:zone-shot', other, unit);
            }
          });
      })
    ),
  ];
};

export default getRules;
