import World from '@civ-clone/core-world/World';
/** What the size of the world sets, from the rules file's world sizes. */
export type WorldSize = {
    /** How many tiles a world of this size has. */
    tiles: number;
    /** How many civilizations it is meant for. */
    civilizations: number;
    /** How many cities a player may have before corruption grows quickly. */
    optimalCities: number;
    /** What an advance's cost is multiplied by, in tenths. */
    techRate: number;
    /** How far apart, in tiles, civilizations start. */
    startDistance: number;
    /** The culture that wins the game for a civilization. */
    cultureToWin: number;
};
/** Tiny, Small, Standard, Large and Huge. */
export declare const worldSizes: WorldSize[];
/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
export declare const nearestSize: (tiles: number) => WorldSize;
/** The size `world` plays as, and Standard with no world yet. */
export declare const worldSizeOf: (world: Pick<World, "width" | "height"> | null) => WorldSize;
export default worldSizeOf;
