import { Air, Land } from '@civ-clone/library-unit/Types';
import { MEETS_NEIGHBOURS_RULE, MEETS_ON_LAND_RULE } from '../../RuleIds';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Meets from '@civ-clone/library-diplomacy/Rules/Unit/Meets';
import MeetsBeside from '@civ-clone/library-diplomacy/Rules/Unit/MeetsBeside';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { neighboursMet } from '@civ-clone/library-diplomacy/lib/playersMet';

export const getRules = (
  dependencies: Pick<Dependencies, 'ruleRegistry' | 'unitRegistry'>
): (Meets | MeetsBeside)[] => [
  new MeetsBeside(
    MEETS_ON_LAND_RULE,
    new Effect(
      (unit: Unit, other: Unit): boolean =>
        unit instanceof Land &&
        unit.tile().isLand() &&
        !(other instanceof Air) &&
        other.tile().isLand()
    )
  ),
  new Meets(
    MEETS_NEIGHBOURS_RULE,
    new Criterion((unit: Unit): boolean => unit instanceof Land),
    new Effect((unit: Unit): Player[] =>
      neighboursMet(unit, dependencies.unitRegistry, dependencies.ruleRegistry)
    )
  ),
];

export default getRules;
