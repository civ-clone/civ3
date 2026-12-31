import {
  Meeting,
  MeetingRules,
  meetingFor as baseMeetingFor,
} from '@civ-clone/base-diplomacy/lib/meeting';
import Dependencies from './Dependencies';
import { Monarchy } from '../../government/Governments';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import isHuman from '../../difficulty/isHuman';
import { republican } from './standing';
import stance from './stance';
import wouldGoToWar from './wouldGoToWar';

export type { Meeting } from '@civ-clone/base-diplomacy/lib/meeting';
export { knownMeeting } from '@civ-clone/base-diplomacy/lib/meeting';

const rulesFor = (dependencies: Dependencies): MeetingRules => ({
  isHuman: (player: Player): boolean =>
    isHuman(player, dependencies.clientRegistry),
  hasSenate: (player: Player): boolean => republican(dependencies, player),
  wouldGoToWar: (player: Player, other: Player): boolean =>
    wouldGoToWar(dependencies, player, other),
  stance: (player, other, random, changeGovernment) =>
    stance(dependencies, player, other, random, changeGovernment),
  changeGovernment: (republic: Player): void => {
    try {
      dependencies.playerGovernmentRegistry
        .getByPlayer(republic)
        .set(new Monarchy());
    } catch (e) {
      // A player with no government to change keeps none.
    }
  },
});

// Made once for each set of dependencies: a meeting is asked for at every step.
const rulesByDependencies = new WeakMap<Dependencies, MeetingRules>();

const meetingRules = (dependencies: Dependencies): MeetingRules => {
  if (!rulesByDependencies.has(dependencies)) {
    rulesByDependencies.set(dependencies, rulesFor(dependencies));
  }

  return rulesByDependencies.get(dependencies)!;
};

// The meeting for `negotiation`, worked out the first time it's asked for: that is when the coin is tossed and a
//  Republic may become a Monarchy.
export const meetingFor = (
  dependencies: Dependencies,
  negotiation: Negotiation,
  random: () => number
): Meeting =>
  baseMeetingFor(dependencies, meetingRules(dependencies), negotiation, random);

export default meetingFor;
