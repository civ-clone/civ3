import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
export declare const KEEP_FEATURES = 'civ3-world:terrain-changed/keep-features';
export declare const CLEAR_IMPROVEMENTS =
  'civ3-world:terrain-changed/clear-improvements';
export declare const CLEAR_YIELD_CACHE =
  'civ3-world:terrain-changed/clear-yield-cache';
/**
 * What changing a tile's terrain does: its river and its resource stay, whatever the new terrain, but not a Grassland's
 *  shield on anything else; a Forest planted over a mine or irrigation takes it away, as does any terrain that can't
 *  have it; and its yields are worked out again.
 */
export declare const getRules: (
  terrainFeatureRegistry?: TerrainFeatureRegistry,
  playerRegistry?: PlayerRegistry,
  tileImprovementRegistry?: TileImprovementRegistry,
  ruleRegistry?: RuleRegistry
) => TerrainChanged[];
export default getRules;
