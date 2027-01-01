import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import isEnemy from '../../bombard/lib/enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';

/**
 * Whether `unit`, on a tile of `player`'s, keeps their city from working it: only one of somebody they're at war with, as
 *  anybody else may cross their land, and not a submarine they haven't found, which would show it was there.
 */
export const isInTheWay = (
  unit: Unit,
  player: Player,
  interactions: InteractionRegistry,
  rules: RuleRegistry
): boolean =>
  isEnemy(player, unit.player(), { interactions }) &&
  isSeenBy(unit, player, rules);

export default isInTheWay;
