import {
  ActiveBuilding,
  BuildingsGame,
  activeBuildings,
  allBuildings,
  playerHas,
  reaching,
} from '../../city-improvement/lib/buildings';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';

const doublers = allBuildings.filter(({ doubles }) => doubles !== undefined),
  helpingElsewhere = allBuildings.filter(
    ({ contentElsewhere }) => contentElsewhere !== undefined
  );

/**
 * What makes a city's citizens content, and how many: its own buildings, which some Wonders double, and the Wonders its
 *  player has in other cities.
 */
export const contentIn = (
  city: City,
  game: Omit<BuildingsGame, 'cities'>
): [source: CityImprovement, citizens: number][] => {
  const player = city.player(),
    elsewhere = helpingElsewhere.flatMap((entry): ActiveBuilding[] => {
      const source = playerHas(player, entry, game);

      return source === null || source.city() === city
        ? []
        : [{ entry, source, given: true }];
    });

  return [
    ...activeBuildings(city, game)
      .filter(({ entry }) => (entry.content ?? 0) > 0)
      .map(({ entry, source }): [CityImprovement, number] => [
        source,
        entry.content! *
          (doublers.some(
            (doubler) =>
              doubler.doubles === entry.building &&
              playerHas(player, doubler, game) !== null
          )
            ? 2
            : 1),
      ]),
    ...reaching(city, elsewhere, game).map(
      ({ entry, source }): [CityImprovement, number] => [
        source,
        entry.contentElsewhere!,
      ]
    ),
  ];
};

export default contentIn;
