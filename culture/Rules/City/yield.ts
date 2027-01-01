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
import { foreigners } from '../../Foreigners';
import { isMobilised } from '../../../mobilisation/lib/mobilise';
import governmentOf from '../../../government/lib/governmentOf';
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
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'cityImprovements'
    | 'extension'
    | 'playerGovernments'
    | 'year'
  >
): CityYield[] => {
  // Of what was built there, what still stands: a building sold or lost makes no more.
  const madeIn = (city: City): number => {
    const built = game.extension(cityHeritages).getByCity(city)?.built() ?? {},
      standing = new Set(
        game.cityImprovements
          .getByCity(city)
          .map((building) => building.constructor.name)
      );

    return Object.entries(built)
      .filter(([building]) => standing.has(building))
      .reduce(
        (total, [building, builtIn]) =>
          total +
          cultureMade(
            cultureByName.get(building) ?? 0,
            builtIn,
            game.year.value()
          ),
        0
      );
  };

  // A government that has no time for other peoples makes no culture where most are of one.
  const isWelcome = (city: City): boolean =>
    !governmentOf(city.player(), game).xenophobic ||
    game
      .extension(foreigners)
      .getByCity(city)
      .reduce((total, entry) => total + entry.citizens(), 0) *
      2 <=
      game.cityGrowth.getByCity(city).size();

  // A civilization that has turned to making war has half the time for it.
  const culture = (city: City): number =>
    isMobilised(city.player(), game)
      ? Math.floor(madeIn(city) / 2)
      : madeIn(city);

  return [
    new CityYield(
      'civ3-culture:city/yield/culture',
      new Criterion((city: City): boolean => culture(city) > 0),
      new Criterion(isWelcome),
      new Effect((city: City): Yield => new Culture(culture(city))),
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
