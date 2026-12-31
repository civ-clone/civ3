import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Barricade, Fortress } from '../../../world/TileImprovements';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';

export const getRules: (
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Built[] = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance
): Built[] => [
  new Built(
    'civ3-city:tile-improvement/built/no-fortress-in-city',
    new Low(),
    new Criterion(
      (tile: Tile, tileImprovement: TileImprovement): boolean =>
        tileImprovement instanceof Fortress ||
        tileImprovement instanceof Barricade
    ),
    new Criterion(
      (tile: Tile): boolean => cityRegistry.getByTile(tile) !== null
    ),
    // Asked when it runs, not when the rules are picked: `world`'s rule registers the Fortress first.
    new Effect((tile: Tile, tileImprovement: TileImprovement): void => {
      if (tileImprovementRegistry.getByTile(tile).includes(tileImprovement)) {
        ruleRegistry.process(Removed, tile, tileImprovement);
      }
    })
  ),
];

export default getRules;
