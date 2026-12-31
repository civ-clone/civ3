import City from '@civ-clone/core-city/City';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { CitySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { Food } from '../../world/Yields';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Settlers } from '../../unit/Units';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import hasFreshWater from '../../world/lib/freshWater';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { levelNumbers } from '../../difficulty/level';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { terrainEntry } from '../../world/terrainTable';
import { tileWorth } from '../../world/lib/siteValue';
import { worldSizeOf } from '../../world/lib/worldSize';

export type SettlingGame = Pick<
  Game,
  | 'cities'
  | 'cityBuilds'
  | 'cityGrowth'
  | 'difficulty'
  | 'rules'
  | 'terrainFeatures'
  | 'units'
>;

/** Nearer than this to any city, nobody settles. */
export const CITY_DISTANCE = 3;

/** How far a city's citizens go to work. */
const REACH = 2;

/** What a site's tiles come to, at the least: about eight good ones. */
export const ENOUGH = 70;

/** What fresh water adds to a site, without which a town needs an Aqueduct to grow past 6. */
export const FRESH_WATER = 15;

/** A tile that another city could work already is worth this much of what it would be. */
export const SHARED = 0.4;

/** How large a city is before Settlers can leave it, as they take two citizens with them. */
export const SETTLING_SIZE = 3;

/** Whether `city` has the people for Settlers, or will have by the time they are built. */
export const mayMakeSettlers = (
  city: City,
  game: Pick<Game, 'cityGrowth'>
): boolean => {
  const size = game.cityGrowth.getByCity(city).size();

  return (
    size >= SETTLING_SIZE ||
    (size === SETTLING_SIZE - 1 && reduceYield(city.yields(), Food) > 0)
  );
};

/** How many workers a computer player keeps for each of its cities. */
export const WORKERS_PER_CITY = 1.5;

/** Where and how fast the computer players settle, for one game. */
export class Settling {
  // What a tile is worth to a city, with the terrain it was worked out from and how many features that had, as a deposit can
  //  run out or turn up: it is asked of every tile a player knows.
  #worth: WeakMap<Tile, [Terrain, features: number, worth: number]> =
    new WeakMap();
  #areas: WeakMap<Tile, [reach: Tile[], near: Tile[]]> = new WeakMap();
  #game: SettlingGame;

  constructor(game: SettlingGame) {
    this.#game = game;
  }

  private tileWorth(tile: Tile): number {
    const terrain = tile.terrain(),
      features = this.#game.terrainFeatures.getByTerrain(terrain).length,
      known = this.#worth.get(tile);

    if (known?.[0] === terrain && known[1] === features) {
      return known[2];
    }

    const worth = tileWorth(tile, this.#game.terrainFeatures);

    this.#worth.set(tile, [terrain, features, worth]);

    return worth;
  }

  private areaOf(tile: Tile): [Tile[], Tile[]] {
    const known = this.#areas.get(tile);

    if (known !== undefined) {
      return known;
    }

    const area: [Tile[], Tile[]] = [
      tile.getSurroundingArea(REACH).entries(),
      tile.getSurroundingArea(2 * REACH).entries(),
    ];

    this.#areas.set(tile, area);

    return area;
  }

  /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
  site(player: Player, tile: Tile): CitySiteWorth | null {
    if (!terrainEntry(tile.terrain())?.city) {
      return null;
    }

    const holder = holderOf(tile);

    if (holder !== null && holder !== player) {
      return null;
    }

    const [reach, near] = this.areaOf(tile),
      cities = near.filter((other) => this.#game.cities.getByTile(other));

    if (cities.some((city) => city.distanceFrom(tile) < CITY_DISTANCE)) {
      return null;
    }

    const worth =
      reach.reduce(
        (total, other) =>
          total +
          this.tileWorth(other) *
            (cities.some((city) => city.distanceFrom(other) <= REACH)
              ? SHARED
              : 1),
        0
      ) + (hasFreshWater(tile, this.#game.terrainFeatures) ? FRESH_WATER : 0);

    return worth < ENOUGH ? null : { worth, crowded: false };
  }

  /** Whether `player` has fewer cities than the size of the world and the level allow for. */
  private roomToGrow(player: Player): boolean {
    const cities = this.#game.cities.getByPlayer(player);

    return (
      cities.length <
      (worldSizeOf(cities[0]?.tile().map() ?? null).optimalCities *
        levelNumbers(this.#game.difficulty).optimalCities) /
        100
    );
  }

  /** Workers for each city, and one more for the next. */
  workersWanted(player: Player): number {
    return (
      1 +
      Math.ceil(this.#game.cities.getByPlayer(player).length * WORKERS_PER_CITY)
    );
  }

  /** Whether `city` builds Settlers before anything else: large enough, with few enough of them about already. */
  settlersFirst(city: City): boolean {
    const player = city.player(),
      cities = this.#game.cities.getByPlayer(player),
      founders = this.#game.units
        .getByPlayer(player)
        .filter((unit) => unit.hasTrait(FoundsCities)).length,
      onOrder = cities.filter(
        (other) =>
          other !== city &&
          (this.#game.cityBuilds
            .getByCity(other)
            .building()
            ?.item() as unknown) === Settlers
      ).length;

    return (
      // Whoever an add-on keeps out of the contest for the world, as a city state, has the city it wants.
      civilizations([player], this.#game.rules).length > 0 &&
      founders + onOrder < 1 + Math.ceil(cities.length / 2) &&
      mayMakeSettlers(city, this.#game) &&
      this.roomToGrow(player)
    );
  }
}

export default Settling;
