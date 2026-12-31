import {
  Airport,
  Harbour,
  Palace,
} from '../../city-improvement/CityImprovements';
import { Railroad, Road } from '../../world/TileImprovements';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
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

/** A resource lent by one player to another. */
export interface Loan {
  amount(): number;
  from(): Player;
  resource(): Lendable;
  to(): Player;
}

/** What a player has of their own, before anything is lent, and how far it reaches from their capital. */
interface Reach {
  capital: { city: City; group: TradeGroup } | null;
  groups: TradeGroup[];
  hasAirport: boolean;
  /** Every stretch of road their capital's group is on, and where its cities are along it. */
  land: { cities: Tile[]; tiles: Set<Tile> }[];
  ports: City[];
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
 *  over and over. Borders that move, ships that sail and buildings that are lost within a turn count from the next.
 */
export class TradeNetwork {
  private _registries: TradeNetworkRegistries;
  private _mayCross: (player: Player, tile: Tile) => boolean;
  private _closedTo: (player: Player) => Set<Tile>;
  private _known = new Map<Player, [state: string, reach: Reach]>();
  private _joined = new Map<Player, Map<Player, [string, boolean]>>();
  private _lent = new Map<Player, [string, Reach, TradeGroup[]]>();
  private _loansOf: (player: Player) => Loan[];

  constructor(
    registries: TradeNetworkRegistries,
    mayCross: (player: Player, tile: Tile) => boolean = () => true,
    // The water a player's trade can't pass, for its enemies' ships.
    closedTo: (player: Player) => Set<Tile> = () => new Set(),
    // What a player lends and borrows.
    loansOf: (player: Player) => Loan[] = () => []
  ) {
    this._closedTo = closedTo;
    this._loansOf = loansOf;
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

  /** The groups `player`'s cities make, each city in one, with what is lent gone from the capital's and what is borrowed in it. */
  groups(player: Player): TradeGroup[] {
    const loans = this._loansOf(player),
      reach = this.reachOf(player),
      { capital, groups } = reach;

    if (loans.length === 0 || capital === null) {
      return groups;
    }

    const state = loans
        .map((loan) =>
          [loan.from() === player, loan.amount(), loan.resource().name].join()
        )
        .join(';'),
      known = this._lent.get(player);

    if (known?.[0] === state && known[1] === reach) {
      return known[2];
    }

    const resources = new Map(capital.group.resources);

    loans.forEach((loan): void => {
      const resource = loan.resource() as typeof TerrainFeature;

      resources.set(
        resource,
        (resources.get(resource) ?? 0) +
          (loan.to() === player ? loan.amount() : 0 - loan.amount())
      );
    });

    resources.forEach((amount, resource): void => {
      if (amount <= 0) {
        resources.delete(resource);
      }
    });

    const adjusted = groups.map((group) =>
      group === capital.group ? { ...group, resources } : group
    );

    this._lent.set(player, [state, reach, adjusted]);

    return adjusted;
  }

  /** The city `player`'s Palace is in, or `null` while they have none. */
  capitalOf(player: Player): City | null {
    return this.reachOf(player).capital?.city ?? null;
  }

  /** Whether a road joins `tile` to `player`'s capital, or to any city that is joined to it. */
  reaches(player: Player, tile: Tile): boolean {
    return this.reachOf(player).land.some(({ tiles }) => tiles.has(tile));
  }

  /** How many sources of `Resource` of their own `player`'s capital is joined to, whatever they lend of them. */
  supplied(player: Player, Resource: Lendable): number {
    return (
      this.reachOf(player).capital?.group.resources.get(
        Resource as typeof TerrainFeature
      ) ?? 0
    );
  }

  /**
   * Whether trade can go between two players' capitals: by road, by Airports joined to each, or between Harbors
   *  joined to each, by water that the ships of either could sail and no enemy of either has a ship on.
   */
  areJoined(player: Player, other: Player): boolean {
    const [ours, theirs] = [player, other].map((one) => this.reachOf(one)),
      state = [player, other].map((one) => this._known.get(one)![0]).join(';'),
      known = this._joined.get(player)?.get(other);

    if (known?.[0] === state) {
      return known[1];
    }

    const closed = new Set(
        [player, other].flatMap((one) => [...this._closedTo(one)])
      ),
      joined =
        ours.capital !== null &&
        theirs.capital !== null &&
        ((ours.hasAirport && theirs.hasAirport) ||
          // Between any two cities joined to each, which both have to be let through to.
          ours.land.some(({ cities, tiles }) =>
            theirs.land.some(
              (road) =>
                road.cities.some((tile) => tiles.has(tile)) &&
                cities.some((tile) => road.tiles.has(tile))
            )
          ) ||
          (ours.ports.length > 0 &&
            theirs.ports.length > 0 &&
            [player, other].some((sailor) =>
              seaRange(
                [...ours.ports, ...theirs.ports],
                sailor,
                this._registries.playerResearchRegistry.getByPlayer(sailor),
                closed
              ).some((cities) =>
                [ours, theirs].every(({ ports }) =>
                  ports.some((port) => cities.includes(port))
                )
              )
            )));

    this._joined.set(
      player,
      (this._joined.get(player) ?? new Map()).set(other, [state, joined])
    );

    return joined;
  }

  private reachOf(player: Player): Reach {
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
      // Each of these changes as something that could join or part cities is built, or most of them as it's lost.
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

    const reach = this.work(player, cities);

    this._known.set(player, [state, reach]);

    return reach;
  }

  /** How many sources of `Resource` `city` is joined to. */
  sources(city: City, Resource: typeof TerrainFeature): number {
    return this.groupOf(city).resources.get(Resource) ?? 0;
  }

  private work(player: Player, cities: City[]): Reach {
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

    const airports = with_(Airport),
      ports = with_(Harbour);

    join(airports);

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

    const [capital = null] = with_(Palace),
      isWithCapital = (index: number): boolean =>
        capital !== null && root(index) === root(groupOf.get(capital)!),
      isJoinedTo = (city: City): boolean => isWithCapital(groupOf.get(city)!);

    return {
      capital:
        capital === null
          ? null
          : { city: capital, group: groups.get(root(groupOf.get(capital)!))! },
      groups: [...groups.values()],
      hasAirport: airports.some(isJoinedTo),
      land: byLand
        .filter((_, index) => isWithCapital(index))
        .map((tiles) => ({
          cities: tiles.filter((tile) => cityAt.has(tile)),
          tiles: new Set(tiles),
        })),
      ports: ports.filter(isJoinedTo),
    };
  }
}

export default TradeNetwork;
