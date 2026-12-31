import { Water } from '@civ-clone/core-terrain/Types';
import { Forest, Grassland } from '../../Terrains';
import { Irrigation, Mine } from '../../TileImprovements';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import { Shield } from '../../TerrainFeatures';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import replaceFeatures from '@civ-clone/base-terrain-feature/lib/replaceFeatures';
import { terrainEntry } from '../../terrainTable';

export const KEEP_FEATURES = 'civ3-world:terrain-changed/keep-features';
export const CLEAR_IMPROVEMENTS =
  'civ3-world:terrain-changed/clear-improvements';
export const CLEAR_YIELD_CACHE = 'civ3-world:terrain-changed/clear-yield-cache';

/**
 * What changing a tile's terrain does: its river and its resource stay, whatever the new terrain, but not a Grassland's
 *  shield on anything else; a Forest planted over a mine or irrigation takes it away, as does any terrain that can't
 *  have it; and its yields are worked out again.
 */
export const getRules = (
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance,
  playerRegistry: PlayerRegistry = playerRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): TerrainChanged[] => [
  new TerrainChanged(
    KEEP_FEATURES,
    new High(),
    new Effect(
      replaceFeatures(
        terrainFeatureRegistry,
        (features: TerrainFeature[], to: Terrain): TerrainFeature[] =>
          features
            .filter(
              (feature: TerrainFeature): boolean =>
                !(feature instanceof Shield) || to instanceof Grassland
            )
            .map(
              (feature: TerrainFeature): TerrainFeature =>
                new (feature.constructor as new (
                  terrain: Terrain
                ) => TerrainFeature)(to)
            )
      )
    )
  ),

  new TerrainChanged(
    CLEAR_IMPROVEMENTS,
    new Effect((tile: Tile, from: Terrain, to: Terrain): void => {
      const entry = terrainEntry(to);

      tileImprovementRegistry
        .getByTile(tile)
        .filter(
          (improvement: TileImprovement): boolean =>
            to instanceof Water ||
            (improvement instanceof Irrigation &&
              (to instanceof Forest || !entry?.irrigation)) ||
            (improvement instanceof Mine &&
              (to instanceof Forest || !entry?.mine))
        )
        .forEach((improvement: TileImprovement): void => {
          ruleRegistry.process(Removed, tile, improvement);
        });
    })
  ),

  // Nothing else works a tile's yields out again when its terrain changes.
  new TerrainChanged(
    CLEAR_YIELD_CACHE,
    new Effect((tile: Tile): void => {
      tile.clearYieldCache(null);

      playerRegistry.forEach((player: Player): void =>
        tile.clearYieldCache(player)
      );
    })
  ),
];

export default getRules;
