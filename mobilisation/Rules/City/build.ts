import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { isMilitaryBuilding } from '../../lib/military';
import { isMobilised } from '../../lib/mobilise';

/** A mobilised civilization starts no building or Wonder but the military ones. What is under way may be finished. */
export const getRules = (game: Pick<Game, 'extension'>): Build[] => [
  new Build(
    'civ3-mobilisation:city/build/military-only',
    CityImprovement,
    new Criterion(
      (city: City, BuildItem: IConstructor): boolean =>
        Object.prototype.isPrototypeOf.call(CityImprovement, BuildItem) &&
        !isMilitaryBuilding(BuildItem as unknown as typeof CityImprovement)
    ),
    new Effect(
      (city: City): IBuildCriterion =>
        new Criterion((): boolean => !isMobilised(city.player(), game))
    )
  ),
];

export default getRules;
