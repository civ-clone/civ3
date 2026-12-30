import {
  Coast,
  Desert,
  FloodPlain,
  Forest,
  Grassland,
  Hills,
  Jungle,
  Mountains,
  Ocean,
  Plains,
  Sea,
  Swamp,
  Tundra,
  Volcano,
} from './Terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';

/** A terrain as the rules list it. */
export interface TerrainEntry {
  terrain: typeof Terrain;
  food: number;
  shields: number;
  commerce: number;
  /** What irrigation adds in food, a mine in shields and a road in commerce: 0 where each can't be built. */
  irrigation: number;
  mine: number;
  road: number;
  /** The moves it takes to enter. */
  moveCost: number;
  /** What it adds to a defender's strength, in percent. */
  defence: number;
  /** Whether a city can be founded on it. */
  city: boolean;
  /** Whether wheeled units can't enter it without a road. */
  noWheels?: boolean;
}

/** Every terrain, in the order the game lists them. */
export const terrainTable: TerrainEntry[] = [
  {
    terrain: Desert,
    food: 0,
    shields: 1,
    commerce: 0,
    irrigation: 1,
    mine: 1,
    road: 1,
    moveCost: 1,
    defence: 10,
    city: true,
  },
  {
    terrain: Plains,
    food: 1,
    shields: 1,
    commerce: 0,
    irrigation: 1,
    mine: 1,
    road: 1,
    moveCost: 1,
    defence: 10,
    city: true,
  },
  {
    terrain: Grassland,
    food: 2,
    shields: 0,
    commerce: 0,
    irrigation: 1,
    mine: 1,
    road: 1,
    moveCost: 1,
    defence: 10,
    city: true,
  },
  {
    terrain: Tundra,
    food: 1,
    shields: 0,
    commerce: 0,
    irrigation: 0,
    mine: 1,
    road: 1,
    moveCost: 1,
    defence: 10,
    city: true,
  },
  {
    terrain: FloodPlain,
    food: 3,
    shields: 0,
    commerce: 0,
    irrigation: 1,
    mine: 0,
    road: 1,
    moveCost: 1,
    defence: 10,
    city: true,
  },
  {
    terrain: Hills,
    food: 1,
    shields: 1,
    commerce: 0,
    irrigation: 0,
    mine: 2,
    road: 1,
    moveCost: 2,
    defence: 50,
    city: true,
  },
  {
    terrain: Mountains,
    food: 0,
    shields: 1,
    commerce: 0,
    irrigation: 0,
    mine: 2,
    road: 1,
    moveCost: 3,
    defence: 100,
    city: false,
    noWheels: true,
  },
  {
    terrain: Forest,
    food: 1,
    shields: 2,
    commerce: 0,
    irrigation: 0,
    mine: 0,
    road: 1,
    moveCost: 2,
    defence: 25,
    city: true,
  },
  {
    terrain: Jungle,
    food: 1,
    shields: 0,
    commerce: 0,
    irrigation: 0,
    mine: 0,
    road: 1,
    moveCost: 3,
    defence: 25,
    city: true,
    noWheels: true,
  },
  {
    terrain: Swamp,
    food: 1,
    shields: 0,
    commerce: 0,
    irrigation: 0,
    mine: 0,
    road: 1,
    moveCost: 2,
    defence: 20,
    city: false,
    noWheels: true,
  },
  {
    terrain: Volcano,
    food: 0,
    shields: 3,
    commerce: 0,
    irrigation: 0,
    mine: 0,
    road: 0,
    moveCost: 3,
    defence: 80,
    city: false,
    noWheels: true,
  },
  {
    terrain: Coast,
    food: 1,
    shields: 0,
    commerce: 2,
    irrigation: 0,
    mine: 0,
    road: 0,
    moveCost: 1,
    defence: 10,
    city: false,
  },
  {
    terrain: Sea,
    food: 1,
    shields: 0,
    commerce: 1,
    irrigation: 0,
    mine: 0,
    road: 0,
    moveCost: 1,
    defence: 10,
    city: false,
  },
  {
    terrain: Ocean,
    food: 0,
    shields: 0,
    commerce: 0,
    irrigation: 0,
    mine: 0,
    road: 0,
    moveCost: 1,
    defence: 10,
    city: false,
  },
];

const byTerrain = new Map<Function, TerrainEntry>(
  terrainTable.map((entry) => [entry.terrain, entry])
);

/** What the rules say of `terrain`, or `null` for one from another set. */
export const terrainEntry = (
  terrain: Terrain | typeof Terrain
): TerrainEntry | null =>
  byTerrain.get(
    typeof terrain === 'function' ? terrain : terrain.constructor
  ) ?? null;

/** The terrains `picks` answers yes to, in the table's order. */
export const terrainsWhere = (
  picks: (entry: TerrainEntry) => boolean
): (typeof Terrain)[] =>
  terrainTable.filter(picks).map(({ terrain }) => terrain);

export default terrainTable;
