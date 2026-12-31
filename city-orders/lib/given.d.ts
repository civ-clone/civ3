import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** The share of a unit's cost that disbanding it in a city gives, and what a forest does. */
export declare const DISBAND_SHARE: number;
export declare const FOREST_SHIELDS = 10;
/** Whether `city` can use shields it didn't make: nothing goes towards a Wonder of either kind. */
export declare const takesShields: (
  city: City,
  { cityBuilds }: Pick<Game, 'cityBuilds'>
) => boolean;
/** Adds `shields` to what `city` builds, but no more than it still needs. */
export declare const giveShields: (
  city: City,
  shields: number,
  source: string,
  game: Pick<Game, 'cityBuilds'>
) => void;
/** What disbanding `unit` where it stands gives its owner's city there, or `null` for nothing. */
export declare const disbandProduction: (
  unit: Unit,
  game: Pick<Game, 'cities' | 'cityBuilds'>
) => number | null;
