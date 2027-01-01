import { canWarm, warmed, warmingChance } from '../../lib/globalWarming';
import Effect from '@civ-clone/core-rule/Effect';
import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import Engine from '@civ-clone/core-engine/Engine';
import Low from '@civ-clone/core-rule/Priorities/Low';
import PendingEffectRegistry from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import WarmingPollution from '@civ-clone/base-global-warming/Rules/WarmingPollution';
import { Crater, Pollution } from '../../TileImprovements';
import Rule from '@civ-clone/core-rule/Rule';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovementRegistry from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import WarmedTerrain from '@civ-clone/base-global-warming/Rules/WarmedTerrain';
import WarmingLevel from '@civ-clone/base-global-warming/Rules/WarmingLevel';
import WarmingStrike from '@civ-clone/base-global-warming/Rules/WarmingStrike';
import WarmingTarget from '@civ-clone/base-global-warming/Rules/WarmingTarget';
import World from '@civ-clone/core-world/World';
import updateGlobalWarming from '@civ-clone/base-global-warming/lib/globalWarming';

export const GLOBAL_WARMING_RULE = 'civ3-world:turn/end/global-warming';
export const WARMING_TARGET_RULE = 'civ3-world:global-warming/target';
export const WARMING_LEVEL_RULE = 'civ3-world:global-warming/level';
export const WARMING_STRIKE_RULE = 'civ3-world:global-warming/strike';
export const WARMED_TERRAIN_RULE = 'civ3-world:global-warming/terrain';

/**
 * Once everyone has moved, the world may warm (`lib/globalWarming`), and one tile of it drops a step. The level
 *  base-global-warming keeps is how many tiles are polluted.
 */
export const getRules = (
  engine: Engine,
  pendingEffectRegistry: PendingEffectRegistry,
  ruleRegistry: RuleRegistry,
  tileImprovementRegistry: TileImprovementRegistry,
  turn: Turn,
  world: () => World | null,
  randomNumberGenerator: () => number,
  standing: (tile: Tile) => boolean = () => false
): Rule<any, any>[] => {
  // The tile a warming is for: set as it strikes and used straight after, within the one update.
  let chosen: Tile | null = null;

  return [
    new End(
      GLOBAL_WARMING_RULE,
      new Low(),
      new Effect((): void => {
        updateGlobalWarming({
          Pollution,
          engine,
          pendingEffectRegistry,
          ruleRegistry,
          tileImprovementRegistry,
          turn,
          world,
        });
      })
    ),

    // What guns did to the land doesn't warm the world.
    new WarmingPollution(
      'civ3-world:global-warming/pollution',
      new Effect(
        (spoilt: Tile[]): number =>
          spoilt.filter((tile) =>
            tileImprovementRegistry
              .getByTile(tile)
              .some(
                (improvement) =>
                  improvement instanceof Pollution &&
                  !(improvement instanceof Crater)
              )
          ).length
      )
    ),

    new WarmingTarget(
      WARMING_TARGET_RULE,
      new Effect((polluted: number): number => polluted)
    ),

    new WarmingLevel(
      WARMING_LEVEL_RULE,
      new Effect((level: number, target: number): number => target)
    ),

    new WarmingStrike(
      WARMING_STRIKE_RULE,
      new Effect((level: number, polluted: number): boolean => {
        const chance = warmingChance(polluted);

        if (chance === 0 || randomNumberGenerator() >= chance) {
          return false;
        }

        const tiles =
          world()?.filter((tile: Tile): boolean => canWarm(tile, standing)) ??
          [];

        chosen =
          tiles[Math.floor(randomNumberGenerator() * tiles.length)] ?? null;

        return chosen !== null;
      })
    ),

    new WarmedTerrain(
      WARMED_TERRAIN_RULE,
      new Effect((tile: Tile): typeof Terrain | null =>
        tile === chosen ? warmed(tile.terrain()) : null
      )
    ),
  ];
};

export default getRules;
