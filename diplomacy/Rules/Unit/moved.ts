import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { instance as cityRegistryInstance } from '@civ-clone/core-city/CityRegistry';
import InteractionRegistry, {
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import UnitRegistry, {
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import contactMaker, { ContactDependencies } from '../../lib/contact';
import { instance as playerRegistryInstance } from '@civ-clone/core-player/PlayerRegistry';
import { instance as ruleRegistryInstance } from '@civ-clone/core-rule/RuleRegistry';
import { instance as turnInstance } from '@civ-clone/core-turn-based-game/Turn';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

export const getRules = (
  supplied:
    | ContactDependencies
    | InteractionRegistry = interactionRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance
): Moved[] => {
  const dependencies: ContactDependencies =
    supplied instanceof InteractionRegistry
      ? {
          cityRegistry: cityRegistryInstance,
          interactionRegistry: supplied,
          playerRegistry: playerRegistryInstance,
          ruleRegistry: ruleRegistryInstance,
          turn: turnInstance,
          unitRegistry,
        }
      : supplied;

  return [
    new Moved(
      'civ3-diplomacy:unit/moved/contact',
      // Barbarians make contact with no one.
      new Criterion((unit: Unit): boolean => !isBarbarian(unit.player())),
      new Effect((unit: Unit): void =>
        contactMaker(dependencies).lookRound(unit)
      )
    ),
  ];
};

export default getRules;
