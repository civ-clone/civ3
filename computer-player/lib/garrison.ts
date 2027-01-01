import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import { ArmyUnit } from '../../unit/Units';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Unit from '@civ-clone/core-unit/Unit';
import governmentOf from '../../government/lib/governmentOf';
import isEnemy from '../../bombard/lib/enemies';
import resisting from '../../culture/lib/resisting';
import { unitEntry } from '../../unit/unitTable';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';

/** How many guards a city always keeps, however small. */
const FEWEST_GUARDS = 2;

/** How near an enemy that can attack is, in tiles, for a city to keep everybody in it. */
const THREATENED_FROM = 3;

/** Whether `unit` is one to hold a tile with: on land, and no better at attacking than at that. */
export const isGuard = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return (
    unit instanceof Land &&
    !(unit instanceof ArmyUnit) &&
    entry !== null &&
    entry.defence > 0 &&
    entry.defence >= entry.attack
  );
};

/** Whether `player` has a guard on `tile`, other than `but`. */
export const isGuarded = (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>,
  but: Unit | null = null
): boolean =>
  units
    .getByTile(tile)
    .some(
      (unit) =>
        unit !== but &&
        !unit.destroyed() &&
        unit.player() === player &&
        isGuard(unit)
    );

/** Whether `unit` is aboard a ship, and so goes when it does. */
export const isAboard = (unit: Unit): boolean => unit.busy() instanceof Stowed;

/**
 * Whether `unit` can leave `city`: nobody its player knows of near is about to attack it, nobody in it resists, and enough guards stay. They are as many as the shared
 *  computer player keeps, one and another for each four citizens, and all that martial law has a use for, or it would only
 *  send for them to come back.
 */
export const canLeave = (
  unit: Unit,
  city: City,
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'extension'
    | 'interactions'
    | 'playerGovernments'
    | 'rules'
    | 'units'
  >
): boolean =>
  resisting(city, game) === 0 &&
  game.units
    .getByTile(city.tile())
    .filter(
      (other) =>
        other !== unit &&
        !other.destroyed() &&
        isGuard(other) &&
        !isAboard(other)
    ).length >=
    Math.max(
      FEWEST_GUARDS,
      Math.floor(game.cityGrowth.getByCity(city).size() / 4) + 1,
      governmentOf(city.player(), game).militaryPolice
    ) &&
  !city
    .tile()
    .getSurroundingArea(THREATENED_FROM)
    .entries()
    .some((tile) =>
      game.units
        .getByTile(tile)
        .some(
          (other) =>
            !other.destroyed() &&
            other.attack().value() > 0 &&
            isEnemy(unit.player(), other.player(), game) &&
            isSeenBy(other, unit.player(), game.rules)
        )
    );
