import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  CITY_SQUARE_WORK_RULE,
  FIRST_BUILD_DEFENDER_RULE,
} from '../../RuleIds';
import {
  Infantry,
  Musketeer,
  Pikeman,
  Rifleman,
  Spearman,
  Warrior,
} from '../../Units';
import {
  Fortress,
  Irrigation,
  Mine,
  Railroad,
  Road,
} from '../../../world/TileImprovements';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import BuildOnCitySquare from '../BuildOnCitySquare';
import BuildingFortress from '@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress';
import BuildingIrrigation from '@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation';
import BuildingMine from '@civ-clone/base-unit-action-build-mine/Rules/BuildingMine';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import City from '@civ-clone/core-city/City';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';
import isHuman from '../../../difficulty/isHuman';

/** What a person's new city builds first, best first: the best of them it can. */
export const defenders: (typeof Unit)[] = [
  Infantry,
  Rifleman,
  Musketeer,
  Pikeman,
  Spearman,
  Warrior,
];

export { CITY_SQUARE_WORK_RULE, FIRST_BUILD_DEFENDER_RULE };

// The improvement each terrain job builds, by the `Busy` rule its Settlers are given.
const jobs: [typeof Busy, typeof TileImprovement][] = [
  [BuildingFortress, Fortress],
  [BuildingIrrigation, Irrigation],
  [BuildingMine, Mine],
  [BuildingRailroad, Railroad],
  [BuildingRoad, Road],
];

export const getRules: (
  cityBuildRegistry?: CityBuildRegistry,
  clientRegistry?: ClientRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry,
  tileImprovementRegistry?: TileImprovementRegistry
) => Created[] = (
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance
): Created[] => [
  // Workers on the tile a city is founded on stop what may not be built there, or already is.
  new Created(
    CITY_SQUARE_WORK_RULE,
    new Low(),
    new Effect((city: City): void =>
      unitRegistry.getByTile(city.tile()).forEach((unit: Unit): void => {
        const busy = unit.busy(),
          [, Improvement] =
            jobs.find(
              ([BusyType]: [typeof Busy, typeof TileImprovement]): boolean =>
                busy instanceof BusyType
            ) ?? [];

        if (
          Improvement === undefined ||
          (Improvement !== Fortress &&
            !tileImprovementRegistry
              .getByTile(city.tile())
              .some(
                (tileImprovement: TileImprovement): boolean =>
                  tileImprovement instanceof Improvement
              ) &&
            ruleRegistry
              .process(
                BuildOnCitySquare,
                city.tile(),
                Improvement,
                unit.player()
              )
              .every((allowed: boolean): boolean => allowed))
        ) {
          return;
        }

        unit.setBusy();
        unit.setActive();
      })
    )
  ),
  new Created(
    // Low, after the city has been given its build.
    FIRST_BUILD_DEFENDER_RULE,
    new Low(),
    new Criterion((city: City): boolean =>
      isHuman(city.player(), clientRegistry)
    ),
    new Effect((city: City): void => {
      // Looked for here, not in a criterion, as those are all checked before the build is registered.
      const [cityBuild] = cityBuildRegistry.filter(
        (cityBuild) => cityBuild.city() === city
      );

      if (!cityBuild || cityBuild.building() !== null) {
        return;
      }

      const available = cityBuild
          .available()
          .map((buildItem) => buildItem.item()),
        defender = defenders.find((UnitType) => available.includes(UnitType));

      if (!defender) {
        return;
      }

      cityBuild.build(defender);
    })
  ),
];

export default getRules;
