import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  emitFoodStorageExhausted,
  emptyFoodStore,
  foodSupportedUnit as baseFoodSupportedUnit,
  loseFoodSupportedUnit,
  shrinkFromFamine,
} from '@civ-clone/base-city-lifecycle/lib/famine';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoodExhausted from '@civ-clone/core-city-growth/Rules/FoodExhausted';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitSupportFood } from '../../Yields';

// The first unit the city feeds, in the order its units were built (Settlers, in Civ1), or `null`.
const foodSupportedUnit = (cityGrowth: CityGrowth): Unit | null =>
  baseFoodSupportedUnit(cityGrowth, UnitSupportFood);

export const getRules: (engine?: Engine) => FoodExhausted[] = (
  engine: Engine = engineInstance
): FoodExhausted[] => [
  new FoodExhausted(
    'civ3-city:city/food-exhausted/emit',
    new Criterion(
      (cityGrowth: CityGrowth): boolean =>
        cityGrowth.size() > 1 || foodSupportedUnit(cityGrowth) !== null
    ),
    new Effect((cityGrowth: CityGrowth): void => {
      emitFoodStorageExhausted(
        cityGrowth,
        foodSupportedUnit(cityGrowth),
        engine
      );
    })
  ),
  // One, in place of a citizen, whatever the city's size.
  new FoodExhausted(
    'civ3-city:city/food-exhausted/lose-food-supported-unit',
    new Criterion(
      (cityGrowth: CityGrowth): boolean =>
        foodSupportedUnit(cityGrowth) !== null
    ),
    new Effect((cityGrowth: CityGrowth): void =>
      loseFoodSupportedUnit(cityGrowth, UnitSupportFood)
    )
  ),
  new FoodExhausted(
    'civ3-city:city/food-exhausted/shrink',
    new Criterion(
      (cityGrowth: CityGrowth): boolean =>
        // The last citizen never starves, so a city isn't lost to hunger.
        cityGrowth.size() > 1 && foodSupportedUnit(cityGrowth) === null
    ),
    new Effect((cityGrowth: CityGrowth): void => shrinkFromFamine(cityGrowth))
  ),
  // Either way.
  new FoodExhausted(
    'civ3-city:city/food-exhausted/empty-food-store',
    new Effect((cityGrowth: CityGrowth): void => emptyFoodStore(cityGrowth))
  ),
];

export default getRules;
