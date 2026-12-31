import BuildingEntry from '../../../city-improvement/BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import { cityHeritages } from '../../../culture/CityHeritage';

/** The gold that those who come to see a Wonder bring each turn, by how many years old it is at least, oldest first. */
export const touristsByAge: [years: number, gold: number][] = [
  [2501, 14],
  [2251, 12],
  [2001, 10],
  [1876, 8],
  [1751, 6],
  [1501, 4],
  [1000, 2],
];

export const touristGold = (age: number): number =>
  touristsByAge.find(([years]) => age >= years)?.[1] ?? 0;

/**
 * An old Wonder brings its city gold, more as it ages. Only those its owner built there count, as with the culture they
 *  make: a city that changes hands starts afresh.
 */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'extension' | 'year'>
): CityYield[] => {
  const drawing = table.filter(({ tourism }) => tourism),
    broughtTo = (city: City): [building: string, gold: number][] => {
      const heritage = game.extension(cityHeritages).getByCity(city);

      return heritage === null
        ? []
        : drawing
            .map(({ building }): [string, number | null] => [
              building.name,
              heritage.builtIn(building.name),
            ])
            .filter(
              ([name, builtIn]) =>
                builtIn !== null &&
                game.cityImprovements
                  .getByCity(city)
                  .some((standing) => standing.constructor.name === name)
            )
            .map(([building, builtIn]): [string, number] => [
              building,
              touristGold(game.year.value() - builtIn!),
            ])
            .filter(([, gold]) => gold > 0);
    };

  return [
    new CityYield(
      'civ3-wonder:city/yield/tourists',
      new Criterion((city: City): boolean => broughtTo(city).length > 0),
      new Effect((city: City): Gold[] =>
        broughtTo(city).map(([building, gold]) => new Gold(gold, building))
      )
    ),
  ];
};

export default getRules;
