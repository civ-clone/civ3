import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { Palace } from '@civ-clone/library-city/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import { capitalOf } from '../../../culture/lib/flips';
import {
  NewCapitalGame,
  newCapital,
} from '../../../city-improvement/lib/newCapital';

export type CapitalGame = NewCapitalGame &
  Pick<Game, 'cityImprovements' | 'engine' | 'rules'>;

/** Has `loser` rule from another city (`newCapital`), if losing `city` leaves them with no capital. */
const moveCapital = (city: City, loser: Player, game: CapitalGame): void => {
  if (capitalOf(loser, game) !== null) {
    return;
  }

  const capital = newCapital(loser, game, city);

  if (capital === null) {
    return;
  }

  new Palace(capital, game.rules);
  game.engine.emit('palace:moved', loser, capital, city);
};

/** A civilization that loses its capital rules from another, where a Palace stands at once, for nothing. */
export const getRules = (game: CapitalGame): (Captured | Lost)[] => [
  new Captured(
    'civ3-game-end:city/captured/new-capital',
    // Once the captured city has lost its own.
    new Low(),
    new Effect((city: City, captor: Player, loser: Player): void =>
      moveCapital(city, loser, game)
    )
  ),
  // The same for one abandoned, or destroyed.
  new Lost(
    'civ3-game-end:city/lost/new-capital',
    new Low(),
    new Criterion(
      (
        city: City,
        player: Player,
        by: Player | null,
        cause: unknown,
        destroyed: boolean
      ): boolean => destroyed
    ),
    new Effect((city: City, player: Player): void =>
      moveCapital(city, player, game)
    )
  ),
];

export default getRules;
