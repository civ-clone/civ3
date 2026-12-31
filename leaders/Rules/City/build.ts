import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { ArmyUnit } from '../../../unit/Units';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { activeBuildings } from '../../../city-improvement/lib/buildings';
import { mayHaveAnother } from '../../../unit/lib/army';

/** Only the city with the Military Academy builds armies, and only while its player has the cities for another. */
export const getRules = (game: Game): Build[] => [
  new Build(
    'civ3-leaders:city/build/army',
    ArmyUnit,
    new Effect(
      (city: City): IBuildCriterion =>
        new Criterion(
          (): boolean =>
            activeBuildings(city, game).some(
              ({ entry }) => entry.makesArmies
            ) && mayHaveAnother(city.player(), game)
        )
    )
  ),
];

export default getRules;
