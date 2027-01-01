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
export declare const terrainTable: TerrainEntry[];
/** What the rules say of `terrain`, or `null` for one from another set. */
export declare const terrainEntry: (terrain: Terrain | typeof Terrain) => TerrainEntry | null;
/** The terrains `picks` answers yes to, in the table's order. */
export declare const terrainsWhere: (picks: (entry: TerrainEntry) => boolean) => (typeof Terrain)[];
export default terrainTable;
