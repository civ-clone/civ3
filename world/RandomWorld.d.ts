import { RandomWorld } from '@civ-clone/base-random-world/RandomWorldGenerator';
/**
 * What a random world is made of: Tundra for the original's Glacier, as this game has none. Its rivers are laid once it's there
 *  (`lib/placeRivers`), as many as it has land for, whatever its size. The water is told apart then too, and some of the
 *  land changed (`lib/shapeWorld`).
 */
export declare const randomWorld: RandomWorld;
export default randomWorld;
