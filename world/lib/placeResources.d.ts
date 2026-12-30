import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import World from '@civ-clone/core-world/World';
/** The share of Grassland that makes a shield. The rules file doesn't give one, so this is a guess. */
export declare const BONUS_GRASSLAND_SHARE = 0.3;
/** How many of a luxury a world has for each civilization, and how many of them lie together: guesses too. */
export declare const LUXURIES_PER_CIVILIZATION = 1,
  LUXURY_CLUSTER = 3;
/** How many tiles there are for each of a bonus resource's deposits, among those it can lie on: a guess too. */
export declare const TILES_PER_BONUS = 32;
/**
 * Lays a world's resources and its Grassland's shields: each strategic resource as many times as the rules file has for
 *  the number of civilizations the world's size is meant for, each luxury in clusters, so one part of the world has
 *  more than it needs and another none, and each bonus by how much land there is for it.
 */
export declare const placeResources: (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
) => void;
export default placeResources;
