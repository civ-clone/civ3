import {
  Aluminium,
  Cattle,
  Coal,
  Dyes,
  Fish,
  Furs,
  Game,
  Gems,
  Gold,
  Horse,
  Incense,
  Iron,
  Ivory,
  Oasis,
  Oil,
  Rubber,
  Saltpeter,
  Silk,
  Spice,
  Sugar,
  Tobacco,
  TropicalFruit,
  Uranium,
  Whales,
  Wheat,
  Wine,
} from '../world/TerrainFeatures';
import {
  Coast,
  Desert,
  FloodPlain,
  Forest,
  Grassland,
  Hills,
  Jungle,
  Mountains,
  Plains,
  Sea,
  Swamp,
  Tundra,
} from '../world/Terrains';
import {
  Fission,
  Gunpowder,
  IronWorking,
  Refining,
  ReplaceableParts,
  Rocketry,
  SteamPower,
  TheWheel,
} from '../science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';

/** Strategic resources are needed to build things, luxuries make citizens happy, and a bonus only adds to its tile. */
export type ResourceKind = 'strategic' | 'luxury' | 'bonus';

/** A resource as the rules list it. */
export interface ResourceEntry {
  resource: typeof TerrainFeature;
  kind: ResourceKind;
  /** What it adds to its tile. */
  food: number;
  shields: number;
  commerce: number;
  /** The advance that lets a player see it. */
  revealedBy?: typeof Advance;
  /** How many of it a world has for every hundred civilizations; none means the world decides. */
  perHundredPlayers?: number;
  /** The chance each turn, 1 in this many, that a deposit in use runs out. */
  runsOutIn?: number;
  terrains: (typeof Terrain)[];
}

/** Every resource, in the order the game lists them. */
export const resourceTable: ResourceEntry[] = [
  {
    resource: Horse,
    kind: 'strategic',
    food: 0,
    shields: 0,
    commerce: 1,
    revealedBy: TheWheel,
    perHundredPlayers: 160,
    terrains: [Plains, Grassland, Hills],
  },
  {
    resource: Iron,
    kind: 'strategic',
    food: 0,
    shields: 1,
    commerce: 0,
    revealedBy: IronWorking,
    perHundredPlayers: 160,
    runsOutIn: 800,
    terrains: [Hills, Mountains],
  },
  {
    resource: Saltpeter,
    kind: 'strategic',
    food: 0,
    shields: 0,
    commerce: 1,
    revealedBy: Gunpowder,
    perHundredPlayers: 120,
    runsOutIn: 800,
    terrains: [Desert, Hills, Mountains],
  },
  {
    resource: Coal,
    kind: 'strategic',
    food: 0,
    shields: 2,
    commerce: 1,
    revealedBy: SteamPower,
    perHundredPlayers: 120,
    runsOutIn: 400,
    terrains: [Hills, Mountains, Jungle],
  },
  {
    resource: Oil,
    kind: 'strategic',
    food: 0,
    shields: 1,
    commerce: 2,
    revealedBy: Refining,
    perHundredPlayers: 120,
    runsOutIn: 200,
    terrains: [Desert, Tundra, Swamp],
  },
  {
    resource: Rubber,
    kind: 'strategic',
    food: 0,
    shields: 0,
    commerce: 2,
    revealedBy: ReplaceableParts,
    perHundredPlayers: 120,
    terrains: [Forest, Jungle, Swamp],
  },
  {
    resource: Aluminium,
    kind: 'strategic',
    food: 0,
    shields: 2,
    commerce: 0,
    revealedBy: Rocketry,
    perHundredPlayers: 120,
    runsOutIn: 400,
    terrains: [Tundra, Hills],
  },
  {
    resource: Uranium,
    kind: 'strategic',
    food: 0,
    shields: 2,
    commerce: 3,
    revealedBy: Fission,
    perHundredPlayers: 100,
    runsOutIn: 100,
    terrains: [Mountains, Forest],
  },
  {
    resource: Wine,
    kind: 'luxury',
    food: 1,
    shields: 0,
    commerce: 1,
    terrains: [Plains, Grassland, Hills],
  },
  {
    resource: Furs,
    kind: 'luxury',
    food: 0,
    shields: 1,
    commerce: 1,
    terrains: [Tundra, Forest],
  },
  {
    resource: Dyes,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 1,
    terrains: [Forest, Jungle],
  },
  {
    resource: Incense,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 2,
    terrains: [Desert, Hills],
  },
  {
    resource: Spice,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 2,
    terrains: [Forest, Jungle],
  },
  {
    resource: Ivory,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 2,
    terrains: [Plains, Forest],
  },
  {
    resource: Silk,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 3,
    terrains: [Forest, Jungle],
  },
  {
    resource: Gems,
    kind: 'luxury',
    food: 0,
    shields: 0,
    commerce: 4,
    terrains: [Mountains, Jungle],
  },
  {
    resource: Whales,
    kind: 'bonus',
    food: 1,
    shields: 1,
    commerce: 2,
    terrains: [Sea],
  },
  {
    resource: Game,
    kind: 'bonus',
    food: 2,
    shields: 0,
    commerce: 0,
    terrains: [Tundra, Forest, Swamp],
  },
  {
    resource: Fish,
    kind: 'bonus',
    food: 2,
    shields: 0,
    commerce: 1,
    terrains: [Swamp, Coast, Sea],
  },
  {
    resource: Cattle,
    kind: 'bonus',
    food: 2,
    shields: 1,
    commerce: 0,
    terrains: [Plains, Grassland],
  },
  {
    resource: Wheat,
    kind: 'bonus',
    food: 2,
    shields: 0,
    commerce: 0,
    terrains: [Plains, Grassland, FloodPlain],
  },
  {
    resource: Gold,
    kind: 'bonus',
    food: 0,
    shields: 0,
    commerce: 4,
    terrains: [Hills, Mountains],
  },
  {
    resource: Sugar,
    kind: 'bonus',
    food: 1,
    shields: 0,
    commerce: 1,
    terrains: [Plains, Hills],
  },
  {
    resource: TropicalFruit,
    kind: 'bonus',
    food: 1,
    shields: 0,
    commerce: 1,
    terrains: [Jungle],
  },
  {
    resource: Oasis,
    kind: 'bonus',
    food: 2,
    shields: 0,
    commerce: 0,
    terrains: [Desert],
  },
  {
    resource: Tobacco,
    kind: 'bonus',
    food: 0,
    shields: 0,
    commerce: 1,
    terrains: [Grassland, Hills],
  },
];

const byResource = new Map<Function, ResourceEntry>(
  resourceTable.map((entry) => [entry.resource, entry])
);

/** What the rules say of `resource`, or `null` for a feature that isn't one (a river). */
export const resourceEntry = (
  resource: TerrainFeature | typeof TerrainFeature
): ResourceEntry | null =>
  byResource.get(
    typeof resource === 'function' ? resource : resource.constructor
  ) ?? null;

export default resourceTable;
