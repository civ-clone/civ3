import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../unitTable';

/** Whether nobody can tell whose `unit` is. */
export const hidesNationality = (unit: Unit): boolean =>
  unitEntry(unit)?.abilities?.includes('hiddenNationality') ?? false;

/**
 * Whether `unit` can attack who is on `tile` without a war, as nobody could say who began it: it is one that hides whose
 *  it is, or each of those there does. An attack on a city is never overlooked.
 */
export const attacksUnnoticed = (
  unit: Unit,
  tile: Tile,
  { cities, units }: Pick<Game, 'cities' | 'units'>
): boolean => {
  if (cities.getByTile(tile) instanceof City) {
    return false;
  }

  const others = units
    .getByTile(tile)
    .filter((other) => other.player() !== unit.player());

  return (
    others.length > 0 &&
    (hidesNationality(unit) || others.every(hidesNationality))
  );
};
