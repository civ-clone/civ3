import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import { wasAudience } from '../../lib/audience';
import { warCallIn } from '../../lib/warCall';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import { RESTARTS_CLOCK_RULE } from '../../RuleIds';
import OpenedTalks from '@civ-clone/base-diplomacy/OpenedTalks';
import RestartsClock from './RestartsClock';

export const getRules = (dependencies: Dependencies): RestartsClock[] => [
  new RestartsClock(
    RESTARTS_CLOCK_RULE,
    new Criterion(
      (negotiation: Negotiation): boolean =>
        negotiation instanceof OpenedTalks ||
        wasAudience(dependencies, negotiation) ||
        warCallIn(dependencies, negotiation) !== null
    ),
    new Effect((): boolean => false)
  ),
];

export default getRules;
