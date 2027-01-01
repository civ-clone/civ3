import Action from '@civ-clone/core-unit/Action';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `action` has an enemy: an attack, a capture or a trespass at peace. */
export declare const hasEnemy: (action: Action) => boolean;
/** Ends `attacker`'s peace with `victim`. Whether there was one. */
export declare const endPeace: (
  attacker: Player,
  victim: Player,
  interactionRegistry: InteractionRegistry
) => boolean;
/** Ends `unit`'s owner's peace with `action`'s enemy, who holds a grudge if it was attacked. */
export declare const breakPeace: (
  unit: Unit,
  action: Action,
  interactionRegistry: InteractionRegistry,
  ruleRegistry: RuleRegistry
) => void;
export default breakPeace;
