import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { Palace } from '@civ-clone/library-city/CityImprovements';
import Player from '@civ-clone/core-player/Player';

export type CapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'rules'
>;

const hasPalace = (city: City, game: CapitalGame): boolean =>
  game.cityImprovements
    .getByCity(city)
    .some((improvement) => improvement instanceof Palace);

/** A civilization that loses its capital rules from its largest city left, where a Palace stands at once. */
export const getRules = (game: CapitalGame): Captured[] => [
  new Captured(
    'civ3-game-end:city/captured/new-capital',
    // Once the captured city has lost its own.
    new Low(),
    new Effect((city: City, captor: Player, loser: Player): void => {
      const left = game.cities
        .getByPlayer(loser)
        .filter((other) => other !== city && !other.destroyed());

      if (left.length === 0 || left.some((other) => hasPalace(other, game))) {
        return;
      }

      const size = (other: City): number =>
        game.cityGrowth.getByCity(other).size();

      new Palace(
        left.reduce((largest, other) =>
          size(other) > size(largest) ? other : largest
        ),
        game.rules
      );
    })
  ),
];

export default getRules;
