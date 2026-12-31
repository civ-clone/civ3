import BuildingEntry from '../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Every building, Great Wonder and small Wonder. */
export declare const allBuildings: BuildingEntry[];
/** What the rules say of `Building`, or `null` for one from another set. */
export declare const buildingEntry: (
  Building: typeof CityImprovement
) => BuildingEntry | null;
/** What a game's rules read to work out which buildings do anything where. */
export type BuildingsGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'landMasses' | 'playerResearch'
>;
/** Whether what `entry` does has ended for `player`, who has learnt the advance that ends it. */
export declare const isObsolete: (
  { obsoleteWith }: BuildingEntry,
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
/** A building that is doing something for a city. */
export interface ActiveBuilding {
  entry: BuildingEntry;
  /** The building itself, or the Wonder that gives the city one. */
  source: CityImprovement;
  /** Whether a Wonder gives it, rather than the city having built it. */
  given: boolean;
}
/** Everything built by `player` that still does something, wherever it stands. */
export declare const playerBuildings: (
  player: Player,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
) => ActiveBuilding[];
/** The Wonders among `wonders` that reach `city`: those with an effect elsewhere, each as far as its entry says. */
export declare const reaching: (
  city: City,
  wonders: ActiveBuilding[],
  game: Pick<Game, 'landMasses'>
) => ActiveBuilding[];
/** The Wonder `player` has of `entry`'s, if it stands and still does something. */
export declare const playerHas: (
  player: Player,
  entry: BuildingEntry,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => CityImprovement | null;
/** Every building doing something for `city`: its own, then those its player's Wonders give it. */
export declare const activeBuildings: (
  city: City,
  game: Omit<BuildingsGame, 'cities'>
) => ActiveBuilding[];
/** Whether `city` has a working `Building`, its own or one a Wonder gives it. */
export declare const hasActive: (
  city: City,
  Building: typeof CityImprovement,
  game: Omit<BuildingsGame, 'cities'>
) => boolean;
/** What the buildings working for a city add up to in one of their numbers. */
export declare const sumOf: (
  active: ActiveBuilding[],
  key: {
    [K in keyof BuildingEntry]-?: BuildingEntry[K] extends number | undefined
      ? K
      : never;
  }[keyof BuildingEntry]
) => number;
