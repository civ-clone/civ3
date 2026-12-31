import { EffectDescription } from '@civ-clone/core-rule/Description';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Culture from '@civ-clone/base-yield-culture/Culture';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import { allBuildings } from '../../../city-improvement/lib/buildings';
import { cityHeritages } from '../../CityHeritage';

/** How many years old a building is when it makes twice the culture. */
export const OLD = 1000;

export const cultureMade = (
  culture: number,
  builtIn: number,
  year: number
): number => (year - builtIn >= OLD ? culture * 2 : culture);

const makers = allBuildings.filter(({ culture }) => culture !== undefined),
  cultureByName = new Map(
    makers.map(({ building, culture }) => [building.name, culture!])
  );

/** What a city's owner has built there makes culture, twice as much once it is a thousand years old. */
export const getRules = (
  game: Pick<Game, 'extension' | 'year'>
): CityYield[] => {
  const madeIn = (city: City): number =>
    Object.entries(
      game.extension(cityHeritages).getByCity(city)?.built() ?? {}
    ).reduce(
      (total, [building, builtIn]) =>
        total +
        cultureMade(
          cultureByName.get(building) ?? 0,
          builtIn,
          game.year.value()
        ),
      0
    );

  return [
    new CityYield(
      'civ3-culture:city/yield/culture',
      new Criterion((city: City): boolean => madeIn(city) > 0),
      new Effect((city: City): Yield => new Culture(madeIn(city))),
      new Description(
        ...makers.map(
          ({ building, culture }): EffectDescription => ({
            type: 'city_yield',
            subject: building,
            yield: Culture,
            value: culture!,
          })
        )
      )
    ),
  ];
};

export default getRules;
