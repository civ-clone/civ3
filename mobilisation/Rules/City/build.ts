import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Part from '@civ-clone/core-spaceship/Part';
import { isMilitaryBuilding } from '../../lib/military';
import { isMobilised } from '../../lib/mobilise';

/**
 * A mobilised civilization starts no building, Wonder or part of a spaceship but the military ones, nor Wealth: they are
 *  all buildings in the original. What is under way may be finished.
 */
export const getRules = (game: Pick<Game, 'extension'>): Build[] =>
  (
    [
      ['military-only', CityImprovement],
      ['no-spaceship', Part],
    ] as [string, any][]
  ).map(
    ([name, Kind]) =>
      new Build(
        `civ3-mobilisation:city/build/${name}`,
        Kind,
        new Criterion(
          (city: City, BuildItem: IConstructor): boolean =>
            Object.prototype.isPrototypeOf.call(Kind, BuildItem) &&
            !isMilitaryBuilding(BuildItem as unknown as typeof CityImprovement)
        ),
        new Effect(
          (city: City): IBuildCriterion =>
            new Criterion((): boolean => !isMobilised(city.player(), game))
        )
      )
  );

export default getRules;
