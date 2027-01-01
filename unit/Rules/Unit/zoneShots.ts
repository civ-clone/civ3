import { Land, Naval } from '../../Types';
import { Move, SneakMove } from '../../Actions';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Fortress } from '../../../world/TileImprovements';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import {
  activeBuildings,
  allBuildings,
} from '../../../city-improvement/lib/buildings';
import { countedEachTurn } from '@civ-clone/base-unit-orders/countedEachTurn';
import { defenceBonuses } from './strength';
import isEnemy from '../../../bombard/lib/enemies';
import { isLandUnitAtSea } from '@civ-clone/base-unit-orders/sleepAboard';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { roundChance } from '../../lib/rounds';
import hasAbility from '../../lib/abilities';
import { unitEntry, unitTable } from '../../unitTable';

/** How often each unit, and each city's guns, have fired on somebody passing this turn. */
export const zoneShots = countedEachTurn('civ3-unit:zone-shots');

/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last. A city with a Coastal Fortress does the same to ships.
 */
export const getRules = (game: Game): Moved[] => {
  const controls = (unit: Unit): boolean =>
      // Not from a ship's hold.
      !isLandUnitAtSea(unit) &&
      (hasAbility(unit, 'controlsZone', game) ||
        (unit instanceof Land &&
          unit.attack().value() > 0 &&
          game.tileImprovements
            .getByTile(unit.tile())
            .some((improvement) => improvement instanceof Fortress))),
    // What `unit` fires on `at` with: as it attacks, or with its guns if it can't, or from land to sea or back.
    shot = (unit: Unit, at: Unit): number => {
      const { range = 0, strength = 0 } = unitEntry(unit)?.bombard ?? {},
        guns = range > 0 ? strength : 0;

      return unit instanceof Naval === at instanceof Naval
        ? unit.attack().value() || guns
        : guns;
    },
    cityShot = (city: City): number =>
      activeBuildings(city, game).reduce(
        (most, { entry }) => Math.max(most, entry.navalDefence ?? 0),
        0
      ),
    // Whether `unit`, fired on with `strength` where it is, is hit.
    hits = (strength: number, unit: Unit, by: Unit | null): boolean =>
      game.rng() <
      roundChance(
        strength,
        unit.defence().value() *
          (1 +
            defenceBonuses(unit, by, game).reduce(
              (total, [, percent]) => total + percent,
              0
            ) /
              100)
      ),
    // Fires, once a turn, and says if it `hit`.
    fire = (
      by: Unit | City,
      unit: Unit,
      strength: number,
      hit: () => void
    ): void => {
      if (unit.hitPoints()[0] <= 1) {
        return;
      }

      zoneShots.add(by, game);

      if (hits(strength, unit, by instanceof Unit ? by : null)) {
        unit.setDamage(unit.damage() + 1);
        hit();
      }
    };

  return [
    new Moved(
      'civ3-unit:unit/moved/zone-shots',
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          (unit instanceof Land || unit instanceof Naval) &&
          !unit.destroyed() &&
          // Nor at one in a ship's hold as it sails by.
          !isLandUnitAtSea(unit) &&
          (action instanceof Move || action instanceof SneakMove) &&
          action.from() !== action.to()
      ),
      new Effect((unit: Unit, action: Action): void => {
        const beside = new Set(action.from().getNeighbours()),
          passed = action
            .to()
            .getNeighbours()
            .filter((tile) => beside.has(tile)),
          mayFire = (by: Unit | City): boolean =>
            isEnemy(by.player(), unit.player(), game) &&
            zoneShots.of(by, game) === 0 &&
            // Nobody fires on a submarine they don't see.
            isSeenBy(unit, by.player(), game.rules);

        passed
          .flatMap((tile) => game.units.getByTile(tile))
          .filter(
            (other: Unit): boolean =>
              mayFire(other) && controls(other) && shot(other, unit) > 0
          )
          .forEach((other: Unit): void =>
            fire(other, unit, shot(other, unit), () =>
              game.engine.emit('unit:zone-shot', other, unit)
            )
          );

        if (!(unit instanceof Naval)) {
          return;
        }

        passed
          .map((tile) => game.cities.getByTile(tile))
          .filter(
            (city): city is City =>
              city !== null && mayFire(city) && cityShot(city) > 0
          )
          .forEach((city: City): void =>
            fire(city, unit, cityShot(city), () =>
              game.engine.emit('city:zone-shot', city, unit)
            )
          );
      }),
      new Description(
        ...unitTable
          .filter(({ abilities }) => abilities?.includes('controlsZone'))
          .map(({ unit }) => ({
            type: 'zone_shot',
            subject: unit,
            by: 'unit',
          })),
        { type: 'zone_shot', subject: Fortress, by: 'fortress' },
        ...allBuildings
          .filter(({ navalDefence }) => navalDefence !== undefined)
          .map(({ building }) => ({
            type: 'zone_shot',
            subject: building,
            by: 'guns',
          }))
      )
    ),
  ];
};

export default getRules;
