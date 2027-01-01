import {
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from '../../world/TileImprovements';
import { Food, Production, Trade } from '../../world/Yields';
import { CleanPollution } from '../../unit/Actions';
import { jobWork, workerJobs } from '../../unit/Rules/Unit/movementCost';
import City from '@civ-clone/core-city/City';
import { Food as CityFood } from '@civ-clone/library-city/Yields';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Production as CityProduction } from '@civ-clone/library-city/Yields';
import { Shield } from '@civ-clone/library-world/TerrainFeatures';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { governmentTileYield } from '../../world/lib/governmentTileYield';
import hasWater from '../../world/lib/hasWater';
import hasRiver from '../../world/lib/river';
import isHuman from '../../difficulty/isHuman';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { Workers } from '../../unit/Units';
import { isRouteJob } from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import { resourceEntry } from '../../resources/resourceTable';
import { standsBeside } from '../../structures/lib/structures';
import { terrainEntry } from '../../world/terrainTable';

export type LandGame = Pick<
  Game,
  | 'cities'
  | 'clients'
  | 'landMasses'
  | 'playerGovernments'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'tileImprovements'
  | 'turn'
  | 'units'
  | 'workedTiles'
>;

/** What is on a tile. */
export interface Works {
  irrigated: boolean;
  mined: boolean;
  road: boolean;
  railroad: boolean;
}

type Amounts = [food: number, shields: number, commerce: number];

/** What a point of food, a shield and a point of commerce are worth to a city. */
export type Weights = [food: number, shields: number, commerce: number];

/** What a road to a resource is worth besides: the cities joined to it have it. */
export const RESOURCE_ROAD = 4;

/** What improving a tile no citizen works yet is worth, against one that is worked. */
export const UNWORKED = 0.5;

export const worksOn = (
  tile: Tile,
  { tileImprovements }: Pick<Game, 'tileImprovements'>
): Works => {
  const improvements = tileImprovements.getByTile(tile),
    has = (Improvement: typeof TileImprovement): boolean =>
      improvements.some((improvement) => improvement instanceof Improvement);

  return {
    irrigated: has(Irrigation),
    mined: has(Mine),
    road: has(Road) || has(Railroad),
    railroad: has(Railroad),
  };
};

/** What `tile` would make for `player` with `works` on it, by the same tables as `world/Rules/Tile/yield`. */
export const wouldMake = (
  tile: Tile,
  player: Player,
  works: Works,
  game: Pick<Game, 'playerGovernments' | 'terrainFeatures'>
): Amounts => {
  const entry = terrainEntry(tile.terrain());

  if (entry === null) {
    return [0, 0, 0];
  }

  const irrigation = works.irrigated ? entry.irrigation : 0,
    mine = works.mined ? entry.mine : 0;

  let food =
      entry.food + irrigation + (works.railroad && irrigation > 0 ? 1 : 0),
    shields = entry.shields + mine + (works.railroad && mine > 0 ? 1 : 0),
    commerce = entry.commerce + (works.road ? entry.road : 0);

  game.terrainFeatures.getByTerrain(tile.terrain()).forEach((feature) => {
    const resource = resourceEntry(feature);

    food += resource?.food ?? 0;
    shields += (resource?.shields ?? 0) + (feature instanceof Shield ? 1 : 0);
    commerce += resource?.commerce ?? 0;
  });

  if (hasRiver(tile, game.terrainFeatures)) {
    commerce += 1;
  }

  const government =
    game.playerGovernments.filter(
      (playerGovernment) => playerGovernment.player() === player
    )[0] ?? null;

  return [
    governmentTileYield(Food, food, government),
    governmentTileYield(Production, shields, government),
    governmentTileYield(Trade, commerce, government),
  ];
};

/** What `city` is short of: food while it hardly grows, and shields while it hardly builds. */
export const weightsOf = (city: City): Weights => {
  const yields = city.yields(),
    food = reduceYield(yields, CityFood),
    shields = reduceYield(yields, CityProduction);

  return [food < 2 ? 3 : food < 4 ? 1.5 : 0.75, shields < 5 ? 2.5 : 1.75, 1];
};

export const worth = (made: Amounts, weights: Weights): number =>
  made.reduce((total, amount, index) => total + amount * weights[index], 0);

/** The turns it takes a worker who does one turn's work in each, as `TerrainJobValue` has it: theirs do more (`WorkRate`). */
const turnsFor = (improvement: typeof TileImprovement, tile: Tile): number =>
  jobWork(
    workerJobs.find(([, , Improvement]) => Improvement === improvement)![1],
    tile.terrain()
  );

/** The land work worth doing, for one game. What a city is short of is worked out once a turn. */
export class LandWork {
  #game: LandGame;
  #turn: number | null = null;
  #weights: Map<City, Weights> = new Map();
  #waiting: Map<City, [Player, boolean]> = new Map();

  constructor(game: LandGame) {
    this.#game = game;
  }

  /** The city of `player`'s that works `tile`, or else the nearest that could, and whether it is worked. */
  private cityFor(tile: Tile, player: Player): [City, boolean] | null {
    const worked = this.#game.workedTiles.getByTile(tile);

    if (worked !== null) {
      return worked.city().player() === player ? [worked.city(), true] : null;
    }

    const [city] = this.#game.cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed() && city.tiles().includes(tile))
      .sort(
        (a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile)
      );

    return city === undefined ? null : [city, false];
  }

  private forgetLastTurn(): void {
    const turn = this.#game.turn.value();

    if (this.#turn !== turn) {
      this.#turn = turn;
      this.#waiting.clear();
      this.#weights.clear();
    }
  }

  private weights(city: City): Weights {
    this.forgetLastTurn();

    const weights = this.#weights.get(city) ?? weightsOf(city);

    this.#weights.set(city, weights);

    return weights;
  }

  /**
   * What irrigating or mining `tile` adds to what it makes, by what its city is short of: 0 where nothing, or where it
   *  can't be done, for want of water or for a structure in the way.
   */
  gain(tile: Tile, player: Player, kind: 'irrigated' | 'mined'): number {
    const works = worksOn(tile, this.#game),
      found = this.cityFor(tile, player);

    // One is never dug up for the other, or workers would go to and fro as the city's needs do.
    if (
      found === null ||
      works.irrigated ||
      works.mined ||
      !standsBeside(tile, kind === 'mined' ? Mine : Irrigation, this.#game)
    ) {
      return 0;
    }

    const [city, worked] = found,
      weights = this.weights(city),
      worthWith = (more: Partial<Works>): number =>
        worth(
          wouldMake(tile, player, { ...works, ...more }, this.#game),
          weights
        );

    const gain =
      (worthWith({ [kind]: true }) - worthWith({})) * (worked ? 1 : UNWORKED);

    return kind === 'irrigated' &&
      gain > 0 &&
      !hasWater(tile, player, this.#game)
      ? 0
      : gain;
  }

  /** What a road adds to `tile`: what trade its citizens make with one, and more where it joins a resource to the cities. */
  private roadGain(tile: Tile, player: Player): number {
    const works = worksOn(tile, this.#game),
      found = this.cityFor(tile, player);

    if (found === null || works.road) {
      return 0;
    }

    const [, , without] = wouldMake(tile, player, works, this.#game),
      [, , commerce] = wouldMake(
        tile,
        player,
        { ...works, road: true },
        this.#game
      );

    return (
      (commerce - without) * (found[1] ? 1 : UNWORKED) +
      (this.isDeposit(tile) ? RESOURCE_ROAD : 0)
    );
  }

  /** What clearing pollution or a crater gives `tile` back: one of each thing it would make any of. */
  private cleaningGain(tile: Tile, player: Player): number {
    const found = this.cityFor(tile, player);

    if (
      found === null ||
      !this.#game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof Pollution)
    ) {
      return 0;
    }

    return (
      worth(
        wouldMake(tile, player, worksOn(tile, this.#game), this.#game).map(
          (amount) => Math.min(amount, 1)
        ) as Amounts,
        this.weights(found[0])
      ) * (found[1] ? 1 : UNWORKED)
    );
  }

  private isDeposit(tile: Tile): boolean {
    return this.#game.terrainFeatures
      .getByTerrain(tile.terrain())
      .some((feature) =>
        ['luxury', 'strategic'].includes(resourceEntry(feature)?.kind ?? '')
      );
  }

  /** The jobs on `tile` that the shared computer players, who know Civ1's land, don't see for themselves. */
  jobs(tile: Tile, player: Player): TerrainJobValue[] {
    if (
      !tile.isLand() ||
      this.#game.cities.getByTile(tile) !== null ||
      this.cityFor(tile, player) === null
    ) {
      return [];
    }

    const mine = this.gain(tile, player, 'mined'),
      irrigation = this.gain(tile, player, 'irrigated'),
      jobs: TerrainJobValue[] = [
        {
          improvement: 'mine',
          value: mine > irrigation ? mine : 0,
          turns: turnsFor(Mine, tile),
        },
        {
          improvement: 'irrigation',
          value: irrigation >= mine ? irrigation : 0,
          turns: turnsFor(Irrigation, tile),
        },
        {
          improvement: 'road',
          value: this.roadGain(tile, player),
          turns: turnsFor(Road, tile),
        },
        {
          improvement: 'cleanPollution',
          action: 'cleanPollution',
          value: this.cleaningGain(tile, player),
          turns: jobWork(
            workerJobs.find(([Job]) => Job === CleanPollution)![1],
            tile.terrain()
          ),
        },
      ];

    return jobs.filter(({ value }) => value > 0);
  }

  /**
   * Whether a tile `city`'s citizens work wants a mine or water, and nobody is there to see to it: not one across the
   *  water, which nobody can walk to.
   */
  private isWaiting(city: City): boolean {
    this.forgetLastTurn();

    const player = city.player(),
      known = this.#waiting.get(city);

    // One taken this turn is another's to judge.
    if (known !== undefined && known[0] === player) {
      return known[1];
    }

    const land = this.#game.landMasses.getByTile(city.tile()),
      waiting = this.#game.workedTiles
        .getByCity(city)
        .map((worked) => worked.tile())
        .some(
          (tile) =>
            tile !== city.tile() &&
            tile.isLand() &&
            this.#game.landMasses.getByTile(tile) === land &&
            (this.gain(tile, player, 'mined') > 0 ||
              this.gain(tile, player, 'irrigated') > 0) &&
            !this.#game.units
              .getByTile(tile)
              .some((unit) => unit instanceof Workers)
        );

    this.#waiting.set(city, [player, waiting]);

    return waiting;
  }

  /**
   * Whether a route may be built on `tile` yet: the shared computer players, by Civ1's few turns for one, would have every
   *  tile a city can reach joined up before the ones it works were any use. A person's Workers on Automate may, as one
   *  with nothing it may do is handed back.
   */
  private allowsRoute(tile: Tile, player: Player): boolean {
    const found = this.cityFor(tile, player);

    return (
      found === null ||
      found[1] ||
      isHuman(player, this.#game.clients) ||
      this.isDeposit(tile) ||
      !this.isWaiting(found[0])
    );
  }

  /**
   * Whether a worker may do `job` on `tile` of its own accord: anything but water or a mine the tile has no use for, or a
   *  route before the land in use is seen to.
   */
  allows(tile: Tile, player: Player, job: string): boolean {
    if (isRouteJob(job)) {
      return this.allowsRoute(tile, player);
    }

    if (job !== 'irrigation' && job !== 'mine') {
      return true;
    }

    const mine = this.gain(tile, player, 'mined'),
      irrigation = this.gain(tile, player, 'irrigated');

    return job === 'mine'
      ? mine > 0 && mine > irrigation
      : irrigation > 0 && irrigation >= mine;
  }
}

export default LandWork;
