import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  GoodyHutRegistry,
  instance as goodyHutRegistryInstance,
} from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { civilizationEntry } from '../../../civilization/civilizationTable';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import Effect from '@civ-clone/core-rule/Effect';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
import Player from '@civ-clone/core-player/Player';
import LandMass from '@civ-clone/core-world/LandMass';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { worldSizeOf } from '../../lib/worldSize';
import { isLake } from '../../lib/freshWater';
import civ1Distance from '../../lib/civ1Distance';
import siteValue, { startTerrains } from '../../lib/siteValue';
import { startTileAllowed } from '@civ-clone/core-world-generator/Rules/StartTileAllowed';
import { instance as rngInstance } from '@civ-clone/core-random';

export const minimumBuildableTiles = 32;

/** Whether `tile` is next to the sea, and not only a lake. */
const isBySea = (tile: Tile): boolean =>
  tile
    .getNeighbours()
    .some((neighbour) => neighbour.isWater() && !isLake(neighbour));

const isStartTerrain = (tile: Tile): boolean =>
  startTerrains.some((TerrainType) => tile.terrain() instanceof TerrainType);

export type SiteOptions = {
  width: number;
  height: number;
  landMasses: LandMass[];
  // The squares to keep away from: the start squares already used, or the cities there are. Never one of them.
  away: Tile[];
  goodyHutRegistry: GoodyHutRegistry;
  terrainFeatureRegistry: TerrainFeatureRegistry;
  randomNumberGenerator: () => number;
  // The Grassland, Plains or River squares a continent needs to start with: `minimumBuildableTiles` unless given.
  room?: number;
  /** How far from each of `away` a site is looked for first: 10 unless given. */
  distance?: number;
  // Squares that are never taken, whatever else they have.
  excludes?: (tile: Tile, landMass: LandMass) => boolean;
  /**
   * Whether only a site by the sea will do, for as long as there's one far enough from each of `away`. With none, they're
   *  put closer together, by the sea where one is as good as another.
   */
  bySea?: boolean;
  /** Where to be near: one of the nearest quarter of the sites is taken. */
  near?: Tile[];
  // Asked whether a square may be started on (core-world-generator's `StartTileAllowed`): the shared one unless given.
  ruleRegistry?: RuleRegistry;
};

export const pickSite = ({
  width,
  height,
  landMasses,
  away,
  goodyHutRegistry,
  terrainFeatureRegistry,
  randomNumberGenerator,
  room: roomAsked = minimumBuildableTiles,
  distance = 10,
  excludes = (): boolean => false,
  bySea = false,
  near = [],
  ruleRegistry = ruleRegistryInstance,
}: SiteOptions): Tile | undefined => {
  const xMargin = Math.floor((width * 8) / 80),
    yMargin = Math.floor((height * 8) / 50),
    huts = new Set<Tile>(
      goodyHutRegistry.entries().map((goodyHut) => goodyHut.tile())
    ),
    xRoomMargin = Math.min(2, Math.floor((width * 2) / 80)),
    yRoomMargin = Math.min(2, Math.floor((height * 2) / 50)),
    room = new Map<LandMass, number>(
      landMasses.map((landMass: LandMass) => [
        landMass,
        landMass
          .tiles()
          .filter(
            (tile: Tile): boolean =>
              isStartTerrain(tile) &&
              tile.x() >= xRoomMargin &&
              tile.x() < width - xRoomMargin &&
              tile.y() >= yRoomMargin &&
              tile.y() < height - yRoomMargin
          ).length,
      ])
    ),
    land = landMasses
      .flatMap((landMass: LandMass): [Tile, LandMass][] =>
        landMass.tiles().map((tile: Tile): [Tile, LandMass] => [tile, landMass])
      )
      .filter(
        ([tile, landMass]): boolean =>
          tile.isLand() &&
          tile.x() >= xMargin &&
          tile.x() < width - xMargin &&
          tile.y() >= yMargin &&
          tile.y() < height - yMargin &&
          !huts.has(tile) &&
          !away.includes(tile) &&
          !excludes(tile, landMass) &&
          startTileAllowed(tile, ruleRegistry)
      ),
    values = new Map<Tile, number>(
      land.map(([tile]): [Tile, number] => [
        tile,
        siteValue(tile, terrainFeatureRegistry),
      ])
    ),
    toNearest = (tile: Tile, others: Tile[]): number =>
      others.reduce(
        (nearest: number, other: Tile): number =>
          Math.min(nearest, civ1Distance(tile, other)),
        Infinity
      ),
    nearest = new Map<Tile, number>(
      land.map(([tile]): [Tile, number] => [tile, toNearest(tile, away)])
    ),
    // One of `sites`, by chance: of the nearest quarter of them to `near`, if there's anywhere to be near.
    oneOf = (sites: Tile[]): Tile => {
      const nearby =
        near.length === 0
          ? sites
          : sites
              .map((tile): [Tile, number] => [tile, toNearest(tile, near)])
              .sort(([, a], [, b]) => a - b)
              .slice(0, Math.ceil(sites.length / 4))
              .map(([tile]) => tile);

      return nearby[Math.floor(nearby.length * randomNumberGenerator())];
    },
    search = (sites: [Tile, LandMass][], keepAway: boolean) => {
      for (let tries = 0; tries <= 2000; tries += 32) {
        const minimumValue = 12 - Math.floor(tries / 32),
          minimumDistance = keepAway
            ? distance
            : distance - Math.floor((tries * distance) / 2000),
          minimumRoom = roomAsked - Math.floor(tries / 64),
          candidates = sites
            .filter(
              ([tile, landMass]): boolean =>
                (room.get(landMass) ?? 0) >= minimumRoom &&
                values.get(tile)! >= minimumValue &&
                nearest.get(tile)! >= minimumDistance
            )
            .map(([tile]): Tile => tile);

        if (candidates.length > 0) {
          const coastal = bySea ? candidates.filter(isBySea) : [];

          return oneOf(coastal.length > 0 ? coastal : candidates);
        }
      }

      return undefined;
    };

  return (
    (bySea
      ? search(
          land.filter(([tile]) => isBySea(tile)),
          true
        )
      : undefined) ?? search(land, false)
  );
};

/**
 * Where the next civilization starts (`pickSite`): at least the world size's distance from every start square already used, on a continent
 * with 32 Grassland, Plains or River squares. `undefined` when no square passes even the last step: no land away from
 * the edges, with no hut and no start on it, on a continent with any Grassland, Plains or River. `wishes` are what the
 * civilization's own start asks for: the sea, for one good at sailing, and its own culture's others close by.
 */
export const pickStartTile = (
  world: World,
  usedStartSquares: Tile[],
  goodyHutRegistry: GoodyHutRegistry,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  wishes: Pick<SiteOptions, 'bySea' | 'near'> = {}
): Tile | undefined =>
  pickSite({
    width: world.width(),
    height: world.height(),
    landMasses: world.landMasses(),
    away: usedStartSquares,
    distance: worldSizeOf(world).startDistance,
    goodyHutRegistry,
    terrainFeatureRegistry,
    randomNumberGenerator,
    ruleRegistry,
    ...wishes,
  });

// Where each civilization has been put so far, on each world.
const placed = new WeakMap<World, Map<Player, Tile>>();

const cultureGroupOf = (player: Player): string | undefined =>
  civilizationEntry(player.civilization()?.constructor as typeof Civilization)
    ?.cultureGroup;

// The worlds start squares have been looked for on: the client shows that it's happening (`world:generate-start-tiles`)
//  once per world.
const announced = new WeakSet<World>();

export const getRules = (
  engine: Engine = engineInstance,
  randomNumberGenerator: () => number = rngInstance,
  goodyHutRegistry: GoodyHutRegistry = goodyHutRegistryInstance,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): PickStartTile[] => [
  new PickStartTile(
    new Effect((world: World, player: Player, usedStartSquares: Tile[]) => {
      if (!announced.has(world)) {
        announced.add(world);
        engine.emit('world:generate-start-tiles');
      }

      const starts = placed.get(world) ?? new Map<Player, Tile>(),
        group = cultureGroupOf(player),
        start = pickStartTile(
          world,
          usedStartSquares,
          goodyHutRegistry,
          terrainFeatureRegistry,
          randomNumberGenerator,
          ruleRegistry,
          {
            bySea: hasCivilizationTrait(player, 'seafaring'),
            near: [...starts]
              .filter(
                ([other]) =>
                  other !== player &&
                  group !== undefined &&
                  cultureGroupOf(other) === group
              )
              .map(([, tile]) => tile),
          }
        );

      if (start !== undefined) {
        placed.set(world, starts.set(player, start));
      }

      // core-world-generator's rule is typed for a `Tile`. With none, the game's `seatPlayers` stops with "Not enough
      //  `startingSquare`s", as it did when the old picker found none.
      return start as Tile;
    })
  ),
];

export default getRules;
