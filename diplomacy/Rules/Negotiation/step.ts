import {
  MeetingStepNumbers,
  meetingSteps,
} from '@civ-clone/base-diplomacy/lib/meetingSteps';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceTaken from '../../Dialogues/AdvanceTaken';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import { IAction } from '@civ-clone/core-diplomacy/Negotiation/Action';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import Step from '@civ-clone/core-diplomacy/Rules/Negotiation/Step';
import { diplomatAudience } from '../../lib/audience';
import { mayDemand } from '../../lib/clock';
import { meetingDeals } from '@civ-clone/base-diplomacy/lib/meetingDeals';
import { meetingFor } from '../../lib/meeting';
import { MEETING_STEP_RULE } from '../../RuleIds';
import OpenedTalks from '@civ-clone/base-diplomacy/OpenedTalks';
import { republican } from '../../lib/standing';
import { takenBy } from '../../lib/exchanged';
import { warCallTerms } from '../../lib/warCall';

export const stepNumbers: MeetingStepNumbers = {
  openKnowledge: 6,
  provokingTribute: 50,
  goldUnit: 50,
  advanceGiftFear: 4,
  goldGift: (fear: number): number => 2 * fear - 4,
  quietFear: 2,
};

export const getRules = (
  dependencies: Dependencies,
  random: () => number
): Step[] =>
  meetingSteps(
    dependencies,
    {
      // Whether it's a Diplomat's audience is settled as the meeting is first worked out, so that the request is
      //  taken up by this negotiation and no later one.
      meeting: (negotiation: Negotiation) => {
        diplomatAudience(dependencies, negotiation);

        return meetingFor(dependencies, negotiation, random);
      },
      envoyAudience: (negotiation: Negotiation): boolean =>
        diplomatAudience(dependencies, negotiation),
      hasSenate: (player: Player): boolean => republican(dependencies, player),
      mayDemand: (negotiation: Negotiation): boolean =>
        mayDemand(dependencies, negotiation),
      warCall: (negotiation: Negotiation) =>
        warCallTerms(dependencies, negotiation),
      overruled: (player: Player): boolean => republican(dependencies, player),
      carriesOnAfterPeace: true,
      // What each proposal has the two give, which `Rules/Deal/terms` gives as it's accepted.
      deals: meetingDeals(dependencies),
      advanceTaken: (
        player: Player,
        advance: typeof Advance,
        negotiation: Negotiation
      ): IAction =>
        new AdvanceTaken(
          player,
          advance,
          negotiation,
          dependencies.ruleRegistry
        ),
      takenBy,
    },
    stepNumbers
  ).map(
    ([applies, next], index) =>
      new Step(
        `${MEETING_STEP_RULE}/${index}`,
        new Criterion(
          (negotiation: Negotiation): boolean =>
            !(negotiation instanceof OpenedTalks) &&
            applies(negotiation) &&
            next(negotiation) !== null
        ),
        new Effect((negotiation: Negotiation): IAction => next(negotiation)!)
      )
  );

export default getRules;
