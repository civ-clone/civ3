import { ArmyUnit } from '../Units';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import { rankOf } from './rank';
import { unitEntry } from '../unitTable';

/** How often each rank gets away, once it is down to its last hit point. */
export const RETREATS = [0.34, 0.5, 0.58, 0.66];

export type RetreatGame = Pick<
  Game,
  'cities' | 'rules' | 'unitImprovements' | 'units'
>;

// By its kind, but for an army, which is as fast as its members let it be.
const movementOf = (unit: Unit): number =>
  unit instanceof ArmyUnit
    ? unit.movement().value()
    : unitEntry(unit)?.movement ?? 1;

/** How likely `unit` is to get away from `other`: only a land unit that is fast, from one that is slow,
 *  and never an army. */
export const retreatChance = (
  unit: Unit,
  other: Unit,
  game: Pick<Game, 'unitImprovements'>
): number =>
  unit instanceof Land &&
  !(unit instanceof ArmyUnit) &&
  movementOf(unit) > 1 &&
  movementOf(other) <= 1
    ? RETREATS[rankOf(unit, game)]
    : 0;

/**
 * Where `unit`, attacked from `from`, would go: a tile next to its own that nobody else's units or city are on, as far from
 *  the attacker as there is. `null` where there is none, and for one in a city, which it never leaves.
 */
export const refuge = (
  unit: Unit,
  from: Tile,
  { cities, rules, units }: RetreatGame
): Tile | null => {
  const tile = unit.tile(),
    isOthers = (one: City | Unit | null): boolean =>
      one !== null && one.player() !== unit.player();

  if (cities.getByTile(tile) !== null) {
    return null;
  }

  const [best] = tile
    .getNeighbours()
    .filter(
      (to: Tile): boolean =>
        to !== from &&
        to.isLand() &&
        !isOthers(cities.getByTile(to)) &&
        !units.getByTile(to).some(isOthers) &&
        canEnter(unit, to, tile, rules)
    )
    .sort(
      (a: Tile, b: Tile): number => b.distanceFrom(from) - a.distanceFrom(from)
    );

  return best ?? null;
};
