import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
export declare const getRules: (
  cityRegistry?: CityRegistry,
  unitRegistry?: UnitRegistry,
  workedTileRegistry?: WorkedTileRegistry,
  ruleRegistry?: RuleRegistry,
  interactionRegistry?: InteractionRegistry
) => CanBeWorked[];
export default getRules;
