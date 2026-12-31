import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../CityImprovements';

/** A player's first city has a Palace, and so has the first after losing every other. */
export const getRules = ({
  cityImprovements,
  rules,
}: Pick<Game, 'cityImprovements' | 'rules'>): Created[] => [
  new Created(
    'civ3-city-improvement:city/created/palace',
    new Criterion(
      (city: City): boolean =>
        !cityImprovements
          .filter((improvement) => improvement instanceof Palace)
          .some(
            (palace) =>
              palace.city().player() === city.player() &&
              !palace.city().destroyed()
          )
    ),
    new Effect((city: City): void =>
      cityImprovements.register(new Palace(city, rules))
    )
  ),
];

export default getRules;
