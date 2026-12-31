import City from '@civ-clone/core-city/City';
import CityImprovementRegistry from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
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
  interactionRegistry: {
    length: number;
  };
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
export declare class TradeNetwork {
  private _registries;
  private _mayCross;
  private _closedTo;
  private _known;
  constructor(
    registries: TradeNetworkRegistries,
    mayCross?: (player: Player, tile: Tile) => boolean,
    closedTo?: (player: Player) => Set<Tile>
  );
  /** The group `city` is in: itself alone when it's joined to nothing. */
  groupOf(city: City): TradeGroup;
  /** The groups `player`'s cities make, each city in one. */
  groups(player: Player): TradeGroup[];
  /** How many sources of `Resource` `city` is joined to. */
  sources(city: City, Resource: typeof TerrainFeature): number;
  private work;
}
export default TradeNetwork;
