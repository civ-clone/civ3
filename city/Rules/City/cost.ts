import {
  Entertainer,
  Scientist,
  TaxCollector,
} from '@civ-clone/library-city/Specialists';
import { Gold, Luxuries, PopulationSupportFood, Research } from '../../Yields';
import City from '@civ-clone/core-city/City';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
import resisting from '../../../culture/lib/resisting';

/** What each specialist gives. */
export const specialistYields: [
  typeof Specialist,
  new (value: number, provider: string) => Yield,
  number
][] = [
  [Entertainer, Luxuries, 1],
  [TaxCollector, Gold, 2],
  [Scientist, Research, 3],
];

/** What a citizen eats a turn, but for those who resist, who go without. */
export const FOOD_EATEN = 2;

export const getRules = (
  game: Pick<Game, 'cityGrowth' | 'extension' | 'specialists'>
): Cost[] => {
  const { cityGrowth, specialists } = game;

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
    ...specialistYields.map(
      ([SpecialistType, YieldType, value]) =>
        new Cost(
          `civ3-city:city/cost/specialist/${SpecialistType.name}`,
          new Priority(0), // X High
          new Criterion((city: City): boolean =>
            specialists
              .getByCity(city)
              .some((specialist) => specialist instanceof SpecialistType)
          ),
          new Effect(
            (city: City): Yield =>
              new YieldType(
                specialists
                  .getByCity(city)
                  .filter((specialist) => specialist instanceof SpecialistType)
                  .length * value,
                SpecialistType.name
              )
          )
        )
    ),
  ];
};

export default getRules;
