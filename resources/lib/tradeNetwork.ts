import { Harbour, Airport } from '../../city-improvement/CityImprovements';
import { Railroad, Road } from '../../world/TileImprovements';
import { colonyOn } from '../../colonies/lib/colonies';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { resourceEntry } from '../resourceTable';
import { seaRange } from './seaRange';

/** What a group of a player's joined cities shares: every strategic resource and luxury any of them is joined to. */
export interface TradeGroup {
  cities: Set<City>;
  /** Each resource, and how many sources of it the group is joined to. */
  resources: Map<typeof TerrainFeature, number>;
}

export interface TradeNetworkRegistries {
  cityImprovementRegistry: CityImprovementRegistry;
  cityRegistry: CityRegistry;
  /** Wars, embassies and all else between players, which open and close their roads. */
  interactionRegistry: { length: number };
  playerResearchRegistry: PlayerResearchRegistry;
  terrainFeatureRegistry: TerrainFeatureRegistry;
  tileImprovementRegistry: TileImprovementRegistry;
  turn: Turn;
}

/**
 * Which of a player's cities are joined, and what they share. Two cities are joined by a road or railroad between them,
 *  by a Harbor in each and a way by water that the player's ships could sail, or by an Airport in each. A road through
 *  another player's land counts, unless the player is kept out of it (`mayCross`).
 *
 * Worked out when first asked for, and again once anything it depends on has changed: what a city may build asks for it
 *  over and over. Borders that move and ships that sail within a turn count from the next.
 */
export class TradeNetwork {
  private _registries: TradeNetworkRegistries;
  private _mayCross: (player: Player, tile: Tile) => boolean;
  private _closedTo: (player: Player) => Set<Tile>;
  private _known = new Map<Player, [string, TradeGroup[]]>();

  constructor(
    registries: TradeNetworkRegistries,
    mayCross: (player: Player, tile: Tile) => boolean = () => true,
    // The water a player's trade can't pass, for its enemies' ships.
    closedTo: (player: Player) => Set<Tile> = () => new Set()
  ) {
    this._closedTo = closedTo;
    this._registries = registries;
    this._mayCross = mayCross;
  }

  /** The group `city` is in: itself alone when it's joined to nothing. */
  groupOf(city: City): TradeGroup {
    return (
      this.groups(city.player()).find(({ cities }) => cities.has(city)) ?? {
        cities: new Set([city]),
        resources: new Map(),
      }
    );
  }

  /** The groups `player`'s cities make, each city in one. */
  groups(player: Player): TradeGroup[] {
    const {
        cityImprovementRegistry,
        cityRegistry,
        interactionRegistry,
        playerResearchRegistry,
        tileImprovementRegistry,
        turn,
      } = this._registries,
      cities = cityRegistry
        .getByPlayer(player)
        .filter((city: City): boolean => !city.destroyed()),
      // Every one of these goes up or down as something that could join or part cities is built or lost.
      state = [
        turn.value(),
        cities.length,
        cityRegistry.length,
        cityImprovementRegistry.length,
        tileImprovementRegistry.length,
        interactionRegistry.length,
        playerResearchRegistry.getByPlayer(player).complete().length,
      ].join(),
      known = this._known.get(player);

    if (known?.[0] === state) {
      return known[1];
    }

    const groups = this.work(player, cities);

    this._known.set(player, [state, groups]);

    return groups;
  }

  /** How many sources of `Resource` `city` is joined to. */
  sources(city: City, Resource: typeof TerrainFeature): number {
    return this.groupOf(city).resources.get(Resource) ?? 0;
  }

  private work(player: Player, cities: City[]): TradeGroup[] {
    const {
        cityImprovementRegistry,
        playerResearchRegistry,
        terrainFeatureRegistry,
        tileImprovementRegistry,
      } = this._registries,
      research = playerResearchRegistry.getByPlayer(player),
      cityAt = new Map<Tile, City>(cities.map((city) => [city.tile(), city])),
      hasRoad = (tile: Tile): boolean =>
        cityAt.has(tile) ||
        (this._mayCross(player, tile) &&
          tileImprovementRegistry
            .getByTile(tile)
            .some(
              (improvement) =>
                improvement instanceof Road || improvement instanceof Railroad
            )),
      with_ = (Improvement: typeof CityImprovement): City[] =>
        cities.filter((city) =>
          cityImprovementRegistry
            .getByCity(city)
            .some((improvement) => improvement instanceof Improvement)
        ),
      joined = new Set<City>(),
      byLand: Tile[][] = [];

    cities.forEach((start): void => {
      if (joined.has(start)) {
        return;
      }

      const reached = new Set<Tile>([start.tile()]),
        queue = [start.tile()];

      for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
        const city = cityAt.get(tile);

        if (city !== undefined) {
          joined.add(city);
        }

        tile.getNeighbours().forEach((next: Tile): void => {
          if (!reached.has(next) && hasRoad(next)) {
            reached.add(next);
            queue.push(next);
          }
        });
      }

      byLand.push([...reached]);
    });

    // Groups with an Airport each are one, and so are those with Harbors on water the player's ships can cross.
    const groupOf = new Map<City, number>();

    byLand.forEach((tiles, index): void =>
      tiles.forEach((tile): void => {
        const city = cityAt.get(tile);

        if (city !== undefined) {
          groupOf.set(city, index);
        }
      })
    );

    const parent = byLand.map((_, index) => index),
      root = (index: number): number =>
        parent[index] === index ? index : root(parent[index]),
      join = (joinedCities: City[]): void =>
        joinedCities.slice(1).forEach((city): void => {
          parent[root(groupOf.get(city)!)] = root(
            groupOf.get(joinedCities[0])!
          );
        });

    join(with_(Airport));

    const ports = with_(Harbour);

    if (ports.length > 1) {
      seaRange(ports, player, research, this._closedTo(player)).forEach(join);
    }

    const groups = new Map<number, TradeGroup>();

    byLand.forEach((tiles, index): void => {
      const key = root(index),
        group = groups.get(key) ?? { cities: new Set(), resources: new Map() };

      groups.set(key, group);

      tiles.forEach((tile): void => {
        const city = cityAt.get(tile);

        if (city !== undefined) {
          group.cities.add(city);
        }

        if (
          city === undefined &&
          holderOf(tile) !== player &&
          colonyOn(tile, {
            tileImprovements: tileImprovementRegistry,
          })?.player() !== player
        ) {
          return;
        }

        terrainFeatureRegistry
          .getByTerrain(tile.terrain())
          .forEach((feature: TerrainFeature): void => {
            const entry = resourceEntry(feature);

            if (
              entry === null ||
              entry.kind === 'bonus' ||
              (entry.revealedBy !== undefined &&
                !research.completed(entry.revealedBy))
            ) {
              return;
            }

            group.resources.set(
              entry.resource,
              (group.resources.get(entry.resource) ?? 0) + 1
            );
          });
      });
    });

    return [...groups.values()];
  }
}

export default TradeNetwork;
