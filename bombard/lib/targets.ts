import { Air, Naval } from '../../unit/Types';
import { bombardRange, isAircraft, isShip } from './aircraft';
import { Game } from '@civ-clone/core-game';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { buildingTable } from '../../city-improvement/buildingTable';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import { defenceBonuses } from '../../unit/Rules/Unit/strength';
import { builderOn } from '../../structures/lib/structures';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isEnemy from './enemies';
import { pillageOrder } from '../../unit/Rules/Unit/action';
import inSight from './sight';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import stepsBetween from '../../unit/lib/steps';
import { unitEntry } from '../../unit/unitTable';

/** What a citizen, a building and a tile improvement stand up to bombardment with. */
export const CITIZEN = 16;
export const BUILDING = 16;
export const IMPROVEMENT = 16;

/** Something on a tile that a shot could hit, and what it stands up to it with. */
export type Target =
  | { kind: 'unit'; unit: Unit; defence: number }
  | { kind: 'citizen'; city: City; defence: number }
  | { kind: 'building'; building: CityImprovement; defence: number }
  | { kind: 'improvement'; improvement: TileImprovement; defence: number };

/** How likely a shot of `strength` is to hit what stands up to it with `defence`. */
export const hitChance = (strength: number, defence: number): number =>
  strength <= 0 ? 0 : strength / (strength + Math.max(0, defence));

/** Whether `by` can take the last hit point of `target`. */
export const isLethal = (by: Unit, target: Unit): boolean =>
  unitEntry(by)?.abilities?.includes(
    target instanceof Naval ? 'lethalToSea' : 'lethalToLand'
  ) ?? false;

/** Whether a shot from `by` can hurt `target`, which one with a hit point left is spared from most. */
export const canHurt = (by: Unit, target: Unit, inCity: boolean): boolean => {
  if (target.destroyed() || (target instanceof Air && !isLethal(by, target))) {
    return false;
  }

  // Guns on land don't reach what is in a city's harbour or on its runway.
  if (
    inCity &&
    !isShip(by) &&
    !isAircraft(by) &&
    (target instanceof Naval || target instanceof Air)
  ) {
    return false;
  }

  return target.hitPoints()[0] > 1 || isLethal(by, target);
};

/**
 * What `target` stands up to `by`'s shots with: its defence with all that helps it, but that a city's own works against
 *  bombardment count for a number of their own rather than for the percentage they add to a battle.
 */
export const defenceAgainst = (by: Unit, target: Unit, game: Game): number => {
  const city = game.cities.getByTile(target.tile()),
    works = (city === null ? [] : activeBuildings(city, game)).filter(
      ({ entry }) =>
        entry.bombardDefence !== undefined || entry.navalDefence !== undefined
    ),
    percent = defenceBonuses(target, by, game)
      .filter(
        ([name]) => !works.some(({ entry }) => entry.building.name === name)
      )
      .reduce((total, [, bonus]) => total + bonus, 0),
    size = city === null ? 0 : game.cityGrowth.getByCity(city).size();

  return (
    target.defence().value() * (1 + percent / 100) +
    (isAircraft(by)
      ? 0
      : works
          .filter(({ entry }) => !entry.townOnly || size <= 6)
          .reduce(
            (total, { entry }) =>
              total +
              ((isShip(by) ? entry.navalDefence : entry.bombardDefence) ?? 0),
            0
          ))
  );
};

const plainBuildings = new Set<Function>(
  buildingTable.map(({ building }) => building)
);

/** What a shot at `city` can hit, but for units: its buildings, and its people while it has more than one. */
export const buildingsAndPeople = (
  city: City,
  {
    cityGrowth,
    cityImprovements,
  }: Pick<Game, 'cityGrowth' | 'cityImprovements'>
): Target[][] =>
  [
    cityImprovements
      .getByCity(city)
      .filter(
        (building) =>
          !(building instanceof Palace) &&
          plainBuildings.has(building.sourceClass())
      )
      .map(
        (building): Target => ({
          kind: 'building',
          building,
          defence: BUILDING,
        })
      ),
    cityGrowth.getByCity(city).size() > 1
      ? [{ kind: 'citizen', city, defence: CITIZEN } as Target]
      : [],
  ].filter((kind) => kind.length > 0);

/**
 * The kinds of target a shot from `unit` at `tile` is aimed at, one of them picked evenly. None when nothing is left, or
 *  nothing its player sees: not a submarine they haven't found.
 */
export const targetsOn = (unit: Unit, tile: Tile, game: Game): Target[][] => {
  const { cities, tileImprovements, transports, units } = game,
    city = cities.getByTile(tile),
    hurt = units
      .getByTile(tile)
      .filter(
        (other) =>
          isEnemy(unit.player(), other.player(), game) &&
          // Those aboard a ship at sea are hit with it, not by themselves.
          (city !== null || !transports.hasUnit(other)) &&
          canHurt(unit, other, city !== null) &&
          isSeenBy(other, unit.player(), game.rules)
      )
      .map((other): Target & { kind: 'unit' } => ({
        kind: 'unit',
        unit: other,
        defence: defenceAgainst(unit, other, game),
      }))
      .sort((a, b) => b.defence - a.defence);

  // The one that would defend takes it, of those its player sees.
  if (hurt.length > 0) {
    return [[hurt[0]]];
  }

  if (city !== null) {
    if (!isEnemy(unit.player(), city.player(), game)) {
      return [];
    }

    return buildingsAndPeople(city, game);
  }

  // A colony and a structure can be in nobody's land, and whose they are counts.
  const holder = holderOf(tile) ?? builderOn(tile, game);

  // A unit still on the tile that no shot can hurt more doesn't save what it stands on.
  if (holder === null || !isEnemy(unit.player(), holder, game)) {
    return [];
  }

  const improvements = tileImprovements.getByTile(tile),
    next = pillageOrder
      .map((Improvement) =>
        improvements.find((improvement) => improvement instanceof Improvement)
      )
      .find((improvement) => improvement !== undefined);

  return next === undefined
    ? []
    : [[{ kind: 'improvement', improvement: next, defence: IMPROVEMENT }]];
};

/** Whether `tile` is near enough for `unit` to bombard. */
export const inRange = (unit: Unit, tile: Tile): boolean =>
  tile !== unit.tile() && stepsBetween(unit.tile(), tile) <= bombardRange(unit);

/** The tiles `unit` could bombard now: those in reach its player can see, with something there to hit. */
export const bombardTargets = (unit: Unit, game: Game): Tile[] => {
  const range = bombardRange(unit),
    targets =
      range === 0
        ? []
        : unit
            .tile()
            .getSurroundingArea(range)
            .filter(
              (tile: Tile): boolean =>
                inRange(unit, tile) && targetsOn(unit, tile, game).length > 0
            );

  if (targets.length === 0) {
    return [];
  }

  // Only now, as it looks at everything the player has.
  const seen = inSight(unit.player(), game);

  return targets.filter((tile) => seen.has(tile));
};
