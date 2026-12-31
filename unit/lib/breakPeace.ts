import {
  SneakCaptureCity,
  SneakMove,
  SneakNuclearAttack,
  SneakPillage,
} from '../Actions';
import { Peace, Vendetta } from '@civ-clone/library-diplomacy/Declarations';
import Action from '@civ-clone/core-unit/Action';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';

/** Whether `action` has an enemy: an attack, a capture or a trespass at peace. */
export const hasEnemy = (action: Action): boolean =>
  typeof (action as unknown as { enemy?: unknown }).enemy === 'function';

// The actions that end a peace and leave no grudge behind.
const noGrudge: (new (...args: any[]) => Action)[] = [
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
];

/** Ends `unit`'s owner's peace with `action`'s enemy, who holds a grudge if it was attacked. */
export const breakPeace = (
  unit: Unit,
  action: Action,
  interactionRegistry: InteractionRegistry,
  ruleRegistry: RuleRegistry,
  unitRegistry: UnitRegistry = unitRegistryInstance
): void => {
  const enemy = (action as unknown as { enemy(): Player }).enemy(),
    peaceTreaties = interactionRegistry
      .getByPlayers(unit.player(), enemy)
      .filter(
        (interaction): interaction is Peace =>
          interaction instanceof Peace && interaction.active()
      );

  peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(unit.player()));

  if (
    peaceTreaties.length > 0 &&
    !noGrudge.some((ActionType) => action instanceof ActionType) &&
    // A nuclear unit sent at a tile with none of the enemy's units on it attacks nobody.
    !(
      action instanceof SneakNuclearAttack &&
      !unitRegistry
        .getByTile(action.to())
        .some((target: Unit): boolean => target.player() === enemy)
    ) &&
    !hasVendetta(enemy, unit.player(), interactionRegistry)
  ) {
    interactionRegistry.register(
      new Vendetta(enemy, unit.player(), new Never(), ruleRegistry)
    );
  }
};

export default breakPeace;
