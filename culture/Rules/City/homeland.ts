import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { HomelandUnhappiness } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { atWar } from '../../../diplomacy/lib/standing';
import { foreigners } from '../../Foreigners';

/**
 * How many of `city`'s citizens are unhappy as its owner is at war with their own people. No source has the number, so
 *  that it is each of them is mine. Those who resist have no mood.
 */
export const homesickIn = (
  city: City,
  game: Pick<Game, 'extension' | 'interactions'>
): number =>
  game
    .extension(foreigners)
    .getByCity(city)
    .filter((people) => people.citizens() > people.resisting())
    .filter((people) =>
      atWar(
        { interactionRegistry: game.interactions } as any,
        city.player(),
        people.player()
      )
    )
    .reduce(
      (total, people) => total + people.citizens() - people.resisting(),
      0
    );

export const getRules = (
  game: Pick<Game, 'extension' | 'interactions'>
): CityYield[] => [
  new CityYield(
    'civ3-culture:city/yield/homeland',
    new Criterion(
      (city: City): boolean =>
        game.extension(foreigners).getByCity(city).length > 0
    ),
    new Effect((city: City): Yield[] => {
      const homesick = homesickIn(city, game);

      return homesick > 0 ? [new HomelandUnhappiness(homesick)] : [];
    })
  ),
];

export default getRules;
