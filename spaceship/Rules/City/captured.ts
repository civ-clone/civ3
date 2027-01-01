import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import cancelSpaceship from '@civ-clone/base-spaceship/lib/cancelSpaceship';
import { cityHeritages } from '../../../culture/CityHeritage';

/** A civilization that loses its capital, or leaves it, loses its ship. Before the Palace is lost with the city. */
export const getRules = (
  game: Pick<Game, 'cityImprovements' | 'extension' | 'spaceships' | 'turn'>
): (Captured | Destroyed)[] => {
  const isCapital = new Criterion((city: City): boolean =>
    game.cityImprovements
      .getByCity(city)
      .some((building) => building instanceof Palace)
  );

  return [
    new Captured(
      'civ3-spaceship:city/captured/ship-lost',
      new High(),
      isCapital,
      new Effect((city: City, captor: Player, owner: Player): void =>
        cancelSpaceship(owner, game.spaceships)
      )
    ),
    new Destroyed(
      'civ3-spaceship:city/destroyed/ship-lost',
      new High(),
      isCapital,
      // One destroyed as it is taken is its captor's by now, and was never their capital.
      new Criterion(
        (city: City): boolean =>
          game.extension(cityHeritages).getByCity(city)?.takenOn() !==
          game.turn.value()
      ),
      new Effect((city: City): void =>
        cancelSpaceship(city.player(), game.spaceships)
      )
    ),
  ];
};

export default getRules;
