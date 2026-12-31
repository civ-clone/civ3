import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { shapeLand, shapeWater } from '../../lib/shapeWorld';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import World from '@civ-clone/core-world/World';
import placeResources from '../../lib/placeResources';
import placeRivers from '../../lib/placeRivers';
import { instance as rngInstance } from '@civ-clone/core-random';

export const SHAPE = 'civ3-world:world/shaped/terrain';
export const RESOURCES = 'civ3-world:world/shaped/resources';

/**
 * Once a generator has made the land: its water is told apart, its rivers run, and its resources are laid. All before
 *  start tiles are chosen, which read what a tile makes. `High`, so an add-on's own `Shaped` rules come after.
 */
export const getRules = (
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Shaped[] => [
  new Shaped(
    SHAPE,
    new High(),
    new Effect((world: World): void => {
      shapeWater(world);
      placeRivers(world, terrainFeatureRegistry, randomNumberGenerator);
      shapeLand(world, terrainFeatureRegistry, randomNumberGenerator);
    })
  ),
  new Shaped(
    RESOURCES,
    new High(),
    new Effect((world: World): void =>
      placeResources(world, terrainFeatureRegistry, randomNumberGenerator)
    )
  ),
];

export default getRules;
