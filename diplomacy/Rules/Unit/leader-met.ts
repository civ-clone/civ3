import Criterion from '@civ-clone/core-rule/Criterion';
import { DIPLOMAT_AUDIENCE_RULE } from '../../RuleIds';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import LeaderMet from '@civ-clone/base-unit-action-meet-with-leader/Rules/LeaderMet';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { audienceAsked } from '../../lib/audience';
import isHuman from '../../../difficulty/isHuman';

export const getRules = (dependencies: Dependencies): LeaderMet[] => [
  new LeaderMet(
    DIPLOMAT_AUDIENCE_RULE,
    new Criterion(
      (unit: Unit, player: Player): boolean =>
        isHuman(unit.player(), dependencies.clientRegistry) &&
        !isHuman(player, dependencies.clientRegistry)
    ),
    new Effect((unit: Unit, player: Player): void =>
      audienceAsked(dependencies, unit.player(), player)
    )
  ),
];

export default getRules;
