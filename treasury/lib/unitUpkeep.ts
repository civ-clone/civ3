import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import governmentOf from '../../government/lib/governmentOf';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../difficulty/isHuman';
import { levelNumbers } from '../../difficulty/level';
import { sizeClass } from '../../city/lib/size';
import { NationGame, isForeign } from '../../unit/lib/nationOf';
import { unitEntry } from '../../unit/unitTable';

export type UnitUpkeepGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'playerGovernments'
  | 'units'
>;

/** What each of a player's units beyond the free ones costs, how many are free and how many there are to pay for. */
export interface UnitUpkeep {
  each: number;
  free: number;
  paidFor: Unit[];
}

/** Whether a unit is ever paid for: not one captured, nor one a Wonder made, nor a great leader, nor an add-on's, which the rules don't list. */
const isKept = (unit: Unit, game: NationGame): boolean => {
  const entry = unitEntry(unit);

  return entry !== null && !entry.neverBuilt && !isForeign(unit, game);
};

/**
 * What `player`'s units cost a turn. The government keeps some for nothing, by how many towns, cities and metropolises
 *  there are, and a level some more for the computer players. A player without a city pays nothing.
 */
export const unitUpkeep = (
  player: Player,
  game: UnitUpkeepGame
): UnitUpkeep => {
  const { cities, cityGrowth, clients, difficulty, playerGovernments, units } =
      game,
    { allUnitsFree, freeUnits, unitCost } = governmentOf(player, {
      playerGovernments,
    }),
    own = cities.getByPlayer(player).filter((city) => !city.destroyed());

  if (allUnitsFree || own.length === 0 || isBarbarian(player)) {
    return { each: 0, free: Infinity, paidFor: [] };
  }

  const { freeUnits: extra, freeUnitsPerCity } = levelNumbers(difficulty);

  return {
    each: unitCost,
    free:
      own.reduce(
        (total, city) =>
          total + freeUnits[sizeClass(cityGrowth.getByCity(city).size())],
        0
      ) +
      (isHuman(player, clients) ? 0 : extra + freeUnitsPerCity * own.length),
    paidFor: units.getByPlayer(player).filter((unit) => isKept(unit, game)),
  };
};

/** The gold that comes to. */
export const unitGold = ({ each, free, paidFor }: UnitUpkeep): number =>
  Math.max(0, paidFor.length - free) * each;

export default unitUpkeep;
