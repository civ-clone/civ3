import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
export declare const SHAPE = 'civ3-world:world/shaped/terrain';
export declare const RESOURCES = 'civ3-world:world/shaped/resources';
/**
 * Once a generator has made the land: its water is told apart, its rivers run, and its resources are laid. All before
 *  start tiles are chosen, which read what a tile makes. `High`, so an add-on's own `Shaped` rules come after.
 */
export declare const getRules: (
  terrainFeatureRegistry?: TerrainFeatureRegistry,
  randomNumberGenerator?: () => number
) => Shaped[];
export default getRules;
