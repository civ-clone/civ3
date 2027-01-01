import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Specialist from '@civ-clone/core-city/Specialist';
import SpecialistAvailable from '@civ-clone/base-city-lifecycle/Rules/SpecialistAvailable';
import { specialistTable } from '../../lib/specialists';

/** Some kinds of specialist wait for an advance. */
export const getRules = ({
  playerResearch,
}: Pick<Game, 'playerResearch'>): SpecialistAvailable[] =>
  specialistTable
    .filter(({ advance }) => advance !== undefined)
    .map(
      ({ advance, specialist }) =>
        new SpecialistAvailable(
          `civ3-city:city/specialist-available/${specialist.name}`,
          new Criterion(
            (city: City, SpecialistType: typeof Specialist): boolean =>
              SpecialistType === specialist
          ),
          new Effect((city: City): boolean =>
            playerResearch.getByPlayer(city.player()).completed(advance!)
          ),
          new Description({
            type: 'allows_specialist',
            subject: advance!,
            specialist,
          })
        )
    );

export default getRules;
