import { PopulationSupportFood, Production } from '../../Yields';
import { countOf, specialistTable, totalOf } from '../../lib/specialists';
import { CivilEngineer } from '../../Specialists';
import City from '@civ-clone/core-city/City';
import { Capitalization } from '../../../city-improvement/CityImprovements';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import resisting from '../../../culture/lib/resisting';

/** What a citizen eats a turn, but for those who resist, who go without. */
export const FOOD_EATEN = 2;

export const getRules = (
  game: Pick<Game, 'cityBuilds' | 'cityGrowth' | 'extension' | 'specialists'>
): Cost[] => {
  const { cityBuilds, cityGrowth } = game;

  return [
    new Cost(
      'civ3-city:city/cost/population-support-food',
      new Effect(
        (city: City): Yield =>
          new PopulationSupportFood(
            (cityGrowth.getByCity(city).size() - resisting(city, game)) *
              FOOD_EATEN
          )
      )
    ),

    // Here, and not among the city's yields, as no building multiplies them; and first, as the Entertainers' faces are
    //  counted with the rest.
    ...specialistTable
      .filter(({ gives }) => gives !== undefined)
      .map(({ gives, specialist }) => {
        const [YieldType, value] = gives!;

        return new Cost(
          `civ3-city:city/cost/specialist/${specialist.name}`,
          new Priority(0), // X High
          new Criterion(
            (city: City): boolean => countOf(city, specialist, game) > 0
          ),
          new Effect(
            (city: City): Yield =>
              new YieldType(
                countOf(city, specialist, game) * value,
                specialist.name
              )
          )
        );
      }),
    new Cost(
      'civ3-city:city/cost/specialist/CivilEngineer',
      new Priority(0), // X High
      new Criterion((city: City): boolean => totalOf(city, 'builds', game) > 0),
      new Criterion((city: City): boolean => {
        const building = cityBuilds.getByCity(city)?.building()?.item();

        return (
          building !== undefined &&
          (building as unknown) !== Capitalization &&
          (building as unknown as Function).prototype instanceof CityImprovement
        );
      }),
      new Effect(
        (city: City): Yield =>
          new Production(totalOf(city, 'builds', game), CivilEngineer.name)
      )
    ),
  ];
};

export default getRules;
