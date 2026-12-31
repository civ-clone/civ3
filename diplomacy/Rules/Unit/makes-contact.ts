import { CONTACT_ON_LAND_RULE } from '../../RuleIds';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import { Land } from '@civ-clone/library-unit/Types';
import MakesContact from './MakesContact';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { neighboursMet } from '@civ-clone/library-diplomacy/lib/playersMet';

export const getRules = (
  dependencies: Pick<Dependencies, 'ruleRegistry' | 'unitRegistry'>
): MakesContact[] => [
  new MakesContact(
    CONTACT_ON_LAND_RULE,
    // `neighboursMet` asks the same of each neighbour: this saves the asking for a ship or an aircraft.
    new Criterion(
      (unit: Unit): boolean => unit instanceof Land && unit.tile().isLand()
    ),
    new Effect((unit: Unit): Player[] =>
      neighboursMet(unit, dependencies.unitRegistry, dependencies.ruleRegistry)
    )
  ),
];

export default getRules;
