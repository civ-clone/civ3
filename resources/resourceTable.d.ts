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
export declare const resourceTable: ResourceEntry[];
/** What the rules say of `resource`, or `null` for a feature that isn't one (a river). */
export declare const resourceEntry: (resource: TerrainFeature | typeof TerrainFeature) => ResourceEntry | null;
export default resourceTable;
