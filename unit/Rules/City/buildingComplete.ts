import { POPULATION_COST_RULE, REPEAT_UNIT_RULE } from '../../RuleIds';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Unit from '@civ-clone/core-unit/Unit';
import isHuman from '../../../difficulty/isHuman';
import { populationCost } from './hold';

export const getRules = ({
  cityGrowth,
  clients,
}: Pick<Game, 'cityGrowth' | 'clients'>): BuildingComplete[] => [
  // A computer player's city, and one on Auto, chooses again. High, before the completion is announced, so that the
  //  announcement can tell the city carried on.
  new BuildingComplete(
    REPEAT_UNIT_RULE,
    new High(),
    new Criterion(
      (cityBuild: CityBuild, buildItem: BuildableInstance): boolean =>
        buildItem instanceof Unit &&
        !cityBuild.auto() &&
        isHuman(cityBuild.city().player(), clients)
    ),
    new Effect((cityBuild: CityBuild, buildItem: BuildableInstance): void => {
      const UnitType = buildItem.constructor as typeof Unit;

      if (cityBuild.building() === null && cityBuild.getAvailable(UnitType)) {
        cityBuild.build(UnitType);
      }
    })
  ),
  new BuildingComplete(
    POPULATION_COST_RULE,
    new Criterion(
      (cityBuild: CityBuild, buildItem: BuildableInstance): boolean =>
        populationCost(buildItem.constructor) > 0
    ),
    new Effect((cityBuild: CityBuild, buildItem: BuildableInstance): void => {
      const growth = cityGrowth.getByCity(cityBuild.city());

      for (
        let citizens = populationCost(buildItem.constructor);
        citizens > 0 && growth.size() > 1;
        citizens--
      ) {
        growth.shrink(buildItem);
      }
    })
  ),
];

export default getRules;
