import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether `unit`, on a tile of `player`'s, keeps their city from working it: only one of somebody they're at war with, as
 *  anybody else may cross their land, and not a submarine they haven't found, which would show it was there.
 */
export declare const isInTheWay: (
  unit: Unit,
  player: Player,
  interactions: InteractionRegistry,
  rules: RuleRegistry
) => boolean;
export default isInTheWay;
