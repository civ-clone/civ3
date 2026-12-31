import Engine from '@civ-clone/core-engine/Engine';
import PendingEffectRegistry from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import Rule from '@civ-clone/core-rule/Rule';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import World from '@civ-clone/core-world/World';
export declare const GLOBAL_WARMING_RULE = 'civ3-world:turn/end/global-warming';
export declare const WARMING_TARGET_RULE = 'civ3-world:global-warming/target';
export declare const WARMING_LEVEL_RULE = 'civ3-world:global-warming/level';
export declare const WARMING_STRIKE_RULE = 'civ3-world:global-warming/strike';
export declare const WARMED_TERRAIN_RULE = 'civ3-world:global-warming/terrain';
/**
 * Once everyone has moved, the world may warm (`lib/globalWarming`), and one tile of it drops a step. The level
 *  base-global-warming keeps is how many tiles are polluted.
 */
export declare const getRules: (
  engine: Engine,
  pendingEffectRegistry: PendingEffectRegistry,
  ruleRegistry: RuleRegistry,
  tileImprovementRegistry: TileImprovementRegistry,
  turn: Turn,
  world: () => World | null,
  randomNumberGenerator: () => number,
  standing?: (tile: Tile) => boolean
) => Rule<any, any>[];
export default getRules;
