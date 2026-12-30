import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { hasActive, playerBuildings } from '../../lib/buildings';
import { Aqueduct } from '../../CityImprovements';
import BuildingEntry from '../../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { hasFreshWater } from '../../../world/lib/freshWater';
import { isAtSite } from '../../lib/site';
import { siteRule } from '@civ-clone/base-city-improvement-rules/lib/build';

/** A city has one of each building, whether it built it or a Wonder gives it. */
export const notBuiltRule = (game: Game): Build =>
  new Build(
    'civ3-city-improvement:city/build/not-built',
    CityImprovement,
    new Effect(
      (city: City, BuildItem: IConstructor): IBuildCriterion =>
        new Criterion((): boolean => {
          const Building = BuildItem as unknown as typeof CityImprovement;

          return (
            !game.cityImprovements
              .getByCity(city)
              .some((building) => building instanceof Building) &&
            !hasActive(city, Building, game)
          );
        })
    )
  );

/**
 * What the buildings in `table` need that no requirement says: where their city is, a government, and several of another
 *  building across the player's cities.
 */
export const siteRules = (
  table: BuildingEntry[],
  area: string,
  game: Game
): Build[] =>
  table.flatMap(({ building, site, government, needs = [] }) => [
    ...(site === undefined
      ? []
      : [
          siteRule(
            `${area}:city/build/site/${building.name}`,
            building,
            (city) => isAtSite(city, site, game.terrainFeatures)
          ),
        ]),
    ...(government === undefined
      ? []
      : [
          siteRule(
            `${area}:city/build/government/${building.name}`,
            building,
            (city) =>
              game.playerGovernments.getByPlayer(city.player()).is(government)
          ),
        ]),
    ...needs
      .filter(([, count]) => count > 1)
      .map(([Needed, count]) =>
        siteRule(
          `${area}:city/build/several/${building.name}`,
          building,
          (city) =>
            playerBuildings(city.player(), game).filter(
              ({ entry }) => entry.building === Needed
            ).length >= count
        )
      ),
  ]);

export const getRules = (table: BuildingEntry[], game: Game): Build[] => [
  // A city with fresh water has no use for an Aqueduct.
  siteRule(
    'civ3-city-improvement:city/build/aqueduct-needed',
    Aqueduct,
    (city) => !hasFreshWater(city.tile(), game.terrainFeatures)
  ),
  ...siteRules(table, 'civ3-city-improvement', game),
];

export default getRules;
