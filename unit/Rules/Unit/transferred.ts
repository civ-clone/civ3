import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import startAfresh from '../../lib/startAfresh';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { START_AFRESH_RULE } from '../../RuleIds';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import Unit from '@civ-clone/core-unit/Unit';

export const getRules: (
  unitImprovementRegistry?: UnitImprovementRegistry,
  engine?: Engine,
  ruleRegistry?: RuleRegistry
) => Transferred[] = (
  unitImprovementRegistry: UnitImprovementRegistry = unitImprovementRegistryInstance,
  engine: Engine = engineInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Transferred[] => [
  new Transferred(
    START_AFRESH_RULE,
    new Effect((unit: Unit): void =>
      startAfresh(unit, false, unitImprovementRegistry, ruleRegistry)
    )
  ),

  new Transferred(
    'civ3-unit:unit/transferred/emit',
    new Effect((unit: Unit, player: Player, previousPlayer: Player): void => {
      engine.emit('unit:transferred', unit, player, previousPlayer);
    })
  ),
];

export default getRules;
