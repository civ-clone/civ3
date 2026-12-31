import { Food, Production, Trade } from '../../../world/Yields';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import resisting from '../../lib/resisting';

export const RESISTANCE = 'civ3-culture:resistance';

/** Of what a city makes, the share of those of its people who resist is lost: they work no tiles. The food
 *  of the city's own tile is there without them. */
export const getRules = (
  game: Pick<Game, 'cityGrowth' | 'extension'>
): CityYield[] => [
  new CityYield(
    'civ3-culture:city/yield/resistance',
    // After corruption (High) has taken its part, and before the commerce is shared out and any building adds to it.
    new Priority(1500),
    new Criterion((city: City): boolean => resisting(city, game) > 0),
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const share = Math.min(
        1,
        resisting(city, game) /
          Math.max(1, game.cityGrowth.getByCity(city).size())
      );

      return [Food, Production, Trade].flatMap((YieldType) => {
        const own =
            YieldType === Food
              ? reduceYield(city.tile().yields(city.player()), Food)
              : 0,
          lost = Math.floor(
            Math.max(0, reduceYield(yields, YieldType) - own) * share
          );

        return lost > 0 ? [new YieldType(-lost, RESISTANCE)] : [];
      });
    })
  ),
];

export default getRules;
