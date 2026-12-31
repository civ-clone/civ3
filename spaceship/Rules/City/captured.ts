import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import cancelSpaceship from '@civ-clone/base-spaceship/lib/cancelSpaceship';

/** A civilization that loses its capital loses its ship. Before the Palace is lost with the city. */
export const getRules = (
  game: Pick<Game, 'cityImprovements' | 'spaceships'>
): Captured[] => [
  new Captured(
    'civ3-spaceship:city/captured/ship-lost',
    new High(),
    new Criterion((city: City): boolean =>
      game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof Palace)
    ),
    new Effect((city: City, captor: Player, owner: Player): void =>
      cancelSpaceship(owner, game.spaceships)
    )
  ),
];

export default getRules;
