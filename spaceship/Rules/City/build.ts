import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { ApolloProgramme } from '../../../wonder/SmallWonders';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import Part from '@civ-clone/core-spaceship/Part';
import { hasPart } from '../../lib/ship';

const isPart = new Criterion((city: City, BuildItem: IConstructor): boolean =>
  Object.prototype.isPrototypeOf.call(Part, BuildItem)
);

/** Parts need the player's own Apollo Programme, and a ship that is still being built and hasn't the part yet. */
export const getRules = (
  game: Pick<Game, 'cityImprovements' | 'spaceships'>
): Build[] => [
  new Build(
    'civ3-spaceship:city/build/requires-programme',
    Part,
    isPart,
    new Effect(
      (city: City): IBuildCriterion =>
        new Criterion((): boolean =>
          game.cityImprovements
            .getByType(ApolloProgramme)
            .some((programme) => programme.city().player() === city.player())
        )
    )
  ),

  new Build(
    'civ3-spaceship:city/build/missing-part',
    Part,
    isPart,
    new Effect(
      (city: City, BuildItem: IConstructor): IBuildCriterion =>
        new Criterion((): boolean => {
          const spaceship = game.spaceships.getActiveByPlayer(city.player());

          return (
            spaceship === null ||
            (spaceship.launched() === false &&
              !hasPart(spaceship, BuildItem as unknown as typeof Part))
          );
        })
    )
  ),
];

export default getRules;
