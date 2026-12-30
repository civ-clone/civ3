import BuildingEntry from '../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { buildingTable } from '../buildingTable';
import { smallWonderTable } from '../../wonder/smallWonderTable';
import { wonderTable } from '../../wonder/wonderTable';

/** Every building, Great Wonder and small Wonder. */
export const allBuildings: BuildingEntry[] = [
  ...buildingTable,
  ...wonderTable,
  ...smallWonderTable,
];

const byType = new Map<Function, BuildingEntry>(
  allBuildings.map((entry) => [entry.building, entry])
);

/** What the rules say of `Building`, or `null` for one from another set. */
export const buildingEntry = (
  Building: typeof CityImprovement
): BuildingEntry | null => byType.get(Building) ?? null;

/** What a game's rules read to work out which buildings do anything where. */
export type BuildingsGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'landMasses' | 'playerResearch'
>;

/** Whether what `entry` does has ended for `player`, who has learnt the advance that ends it. */
export const isObsolete = (
  { obsoleteWith }: BuildingEntry,
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean =>
  obsoleteWith !== undefined &&
  playerResearch.getByPlayer(player).completed(obsoleteWith);

/** A building that is doing something for a city. */
export interface ActiveBuilding {
  entry: BuildingEntry;
  /** The building itself, or the Wonder that gives the city one. */
  source: CityImprovement;
  /** Whether a Wonder gives it, rather than the city having built it. */
  given: boolean;
}

const activeIn = (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): ActiveBuilding[] =>
  game.cityImprovements
    .getByCity(city)
    .flatMap((source: CityImprovement): ActiveBuilding[] => {
      const entry = buildingEntry(source.constructor as typeof CityImprovement);

      return entry === null || isObsolete(entry, city.player(), game)
        ? []
        : [{ entry, source, given: false }];
    });

/** Everything built by `player` that still does something, wherever it stands. */
export const playerBuildings = (
  player: Player,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
): ActiveBuilding[] =>
  game.cities
    .getByPlayer(player)
    .flatMap((city: City): ActiveBuilding[] => activeIn(city, game));

const sameContinent = (
  city: City,
  other: City,
  { landMasses }: Pick<Game, 'landMasses'>
): boolean =>
  city === other ||
  (landMasses.getByTile(other.tile())?.hasTile(city.tile()) ?? false);

/** The Wonders among `wonders` that reach `city`: those with an effect elsewhere, each as far as its entry says. */
export const reaching = (
  city: City,
  wonders: ActiveBuilding[],
  game: Pick<Game, 'landMasses'>
): ActiveBuilding[] =>
  wonders.filter(
    ({ entry, source }) =>
      !(entry.continentOnly || entry.grants !== undefined) ||
      sameContinent(city, source.city(), game)
  );

/** The rows of the tables that reach beyond their own city, so that a city's own buildings are not all looked through. */
const givers: BuildingEntry[] = allBuildings.filter(
  ({ grants }) => grants !== undefined
);

/** The Wonder `player` has of `entry`'s, if it stands and still does something. */
export const playerHas = (
  player: Player,
  entry: BuildingEntry,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): CityImprovement | null =>
  isObsolete(entry, player, game)
    ? null
    : game.cityImprovements
        .getByType(entry.building, false)
        .find(
          (building: CityImprovement): boolean =>
            building.city().player() === player
        ) ?? null;

/** Every building doing something for `city`: its own, then those its player's Wonders give it. */
export const activeBuildings = (
  city: City,
  game: Omit<BuildingsGame, 'cities'>
): ActiveBuilding[] => {
  const active = activeIn(city, game);

  givers.forEach((giver) => {
    if (active.some(({ entry }) => entry.building === giver.grants)) {
      return;
    }

    const source = playerHas(city.player(), giver, game);

    if (source !== null && sameContinent(city, source.city(), game)) {
      active.push({
        entry: buildingEntry(giver.grants!)!,
        source,
        given: true,
      });
    }
  });

  return active;
};

/** Whether `city` has a working `Building`, its own or one a Wonder gives it. */
export const hasActive = (
  city: City,
  Building: typeof CityImprovement,
  game: Omit<BuildingsGame, 'cities'>
): boolean =>
  activeBuildings(city, game).some(({ entry }) => entry.building === Building);

/** What the buildings working for a city add up to in one of their numbers. */
export const sumOf = (
  active: ActiveBuilding[],
  key: {
    [K in keyof BuildingEntry]-?: BuildingEntry[K] extends number | undefined
      ? K
      : never;
  }[keyof BuildingEntry]
): number =>
  active.reduce(
    (total, { entry }) => total + ((entry[key] as number | undefined) ?? 0),
    0
  );
