import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Production } from '../../world/Yields';
import { SmallWonder } from '../../wonder/SmallWonders';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { unitEntry } from '../../unit/unitTable';

/** The share of a unit's cost that disbanding it in a city gives, and what a forest does. */
export const DISBAND_SHARE = 1 / 4;
export const FOREST_SHIELDS = 10;

/** Whether `city` can use shields it didn't make: nothing goes towards a Wonder of either kind. */
export const takesShields = (
  city: City,
  { cityBuilds }: Pick<Game, 'cityBuilds'>
): boolean => {
  const Item = cityBuilds.getByCity(city).building()?.item();

  return (
    Item !== undefined &&
    ![Wonder, SmallWonder].some((Type) =>
      Object.prototype.isPrototypeOf.call(Type, Item)
    )
  );
};

/** Adds `shields` to what `city` builds, but no more than it still needs. */
export const giveShields = (
  city: City,
  shields: number,
  source: string,
  game: Pick<Game, 'cityBuilds'>
): void => {
  const cityBuild = game.cityBuilds.getByCity(city),
    given = Math.min(shields, cityBuild.remaining());

  if (given > 0) {
    cityBuild.add(new Production(given, source));
  }
};

/** What disbanding `unit` where it stands gives its owner's city there, or `null` for nothing. */
export const disbandProduction = (
  unit: Unit,
  game: Pick<Game, 'cities' | 'cityBuilds'>
): number | null => {
  const city = game.cities.getByTile(unit.tile()),
    shields = Math.floor((unitEntry(unit)?.cost ?? 0) * DISBAND_SHARE);

  return city !== null &&
    city.player() === unit.player() &&
    shields > 0 &&
    takesShields(city, game)
    ? shields
    : null;
};
