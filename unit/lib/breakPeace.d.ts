import Action from '@civ-clone/core-unit/Action';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/** Whether `action` has an enemy: an attack, a capture or a trespass at peace. */
export declare const hasEnemy: (action: Action) => boolean;
/** Ends `unit`'s owner's peace with `action`'s enemy, who holds a grudge if it was attacked. */
export declare const breakPeace: (
  unit: Unit,
  action: Action,
  interactionRegistry: InteractionRegistry,
  ruleRegistry: RuleRegistry,
  unitRegistry?: UnitRegistry
) => void;
export default breakPeace;
