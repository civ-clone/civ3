import BarbarianCamp from '../../barbarians/BarbarianCamp';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Fortified } from '../../unit/UnitImprovements';
import { Land } from '../../unit/Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Withdrawal from '../Withdrawal';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import { civ1Distance } from '../../world/lib/civ1Distance';
import { mightSink } from '../../unit/Rules/Player/turnEnd';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

export type WithdrawGame = Pick<
  Game,
  | 'cities'
  | 'goodyHuts'
  | 'landMasses'
  | 'rules'
  | 'tileImprovements'
  | 'unitImprovements'
  | 'units'
>;

/** How far off the land somebody may be put: any farther and they are sent home. */
const FARTHEST = 12;

const mayStand = (unit: Unit, tile: Tile, game: WithdrawGame): boolean => {
  const holder = holderOf(tile),
    city = game.cities.getByTile(tile);

  return (
    (holder === null || holder === unit.player()) &&
    (city === null || city.player() === unit.player()) &&
    (tile.isLand() === unit instanceof Land ||
      city?.player() === unit.player()) &&
    game.units
      .getByTile(tile)
      .every((other) => other.player() === unit.player()) &&
    // Nobody is sent where they'd drown, whatever their civilization knows of the sea.
    !mightSink(unit, false, tile) &&
    // Nor to open a village or scatter a camp.
    game.goodyHuts.getByTile(tile) === null &&
    !game.tileImprovements
      .getByTile(tile)
      .some((improvement) => improvement instanceof BarbarianCamp) &&
    canEnter(unit, tile, unit.tile(), game.rules)
  );
};

/** The waters a ship on `from` can sail to without going far, through cities too. */
const watersFrom = (from: Tile, game: WithdrawGame): Set<Tile> => {
  const found = new Set<Tile>([from]);

  for (const tile of found) {
    tile
      .getNeighbours()
      .filter(
        (next) =>
          civ1Distance(from, next) <= FARTHEST &&
          (next.isWater() || game.cities.getByTile(next) !== null)
      )
      .forEach((next) => found.add(next));
  }

  return found;
};

/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
export const wayOut = (unit: Unit, game: WithdrawGame): Tile | null => {
  const from = unit.tile(),
    land = game.landMasses.getByTile(from),
    waters = unit instanceof Land ? null : watersFrom(from, game),
    nearest = <T>(items: T[], tileOf: (item: T) => Tile): T | null =>
      items.reduce<[T | null, number]>(
        ([best, least], item) => {
          const distance = civ1Distance(from, tileOf(item));

          return distance < least ? [item, distance] : [best, least];
        },
        [null, Infinity]
      )[0];

  for (let radius = 1; radius <= FARTHEST; radius++) {
    const tile = nearest(
      from
        .getSurroundingArea(radius)
        .entries()
        .filter(
          (tile) =>
            civ1Distance(from, tile) === radius &&
            (waters === null
              ? game.landMasses.getByTile(tile) === land
              : waters.has(tile)) &&
            mayStand(unit, tile, game)
        ),
      (tile) => tile
    );

    if (tile !== null) {
      return tile;
    }
  }

  return (
    nearest(
      game.cities
        .getByPlayer(unit.player())
        .filter(
          (city: City) =>
            !city.destroyed() && (unit instanceof Land || city.tile().isCoast())
        ),
      (city) => city.tile()
    )?.tile() ?? null
  );
};

/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
export const withdraw = (units: Unit[], game: WithdrawGame): Unit[] =>
  units.filter((unit) => {
    const to = unit.destroyed() ? null : wayOut(unit, game);

    if (to === null) {
      return false;
    }

    // Not dug in where it is going.
    game.unitImprovements
      .getByUnit(unit)
      .filter((improvement) => improvement instanceof Fortified)
      .forEach((improvement) => game.unitImprovements.unregister(improvement));
    unit.action(new Withdrawal(unit.tile(), to, unit, game.rules));

    return true;
  });
