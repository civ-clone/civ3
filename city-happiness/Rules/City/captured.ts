import { CIVIL_DISORDER, LEADER_CELEBRATION } from '../../lib/cityStatus';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { forgetCityStatuses } from '@civ-clone/base-city-happiness-status/lib/cityStatus';

/** A city that changes hands starts neither in disorder nor celebrating for its new owner, who is told of neither ending. */
export const getRules = ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>): (Captured | Transferred)[] => {
  const forget = (city: City): void =>
    forgetCityStatuses(
      city,
      [CIVIL_DISORDER, LEADER_CELEBRATION],
      pendingEffects
    );

  return [
    new Captured(
      'civ3-city-happiness:city/captured/forget-status',
      new High(),
      new Effect(forget)
    ),
    new Transferred(
      'civ3-city-happiness:city/transferred/forget-status',
      new High(),
      new Effect(forget)
    ),
  ];
};

export default getRules;
