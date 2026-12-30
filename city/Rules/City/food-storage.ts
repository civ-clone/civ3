import {
  exhaustFood,
  hasFoodToGrow,
  isFoodExhausted,
} from '@civ-clone/base-city-lifecycle/lib/foodStorage';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoodStorage from '@civ-clone/core-city-growth/Rules/FoodStorage';
import { Game } from '@civ-clone/core-game';
import { activeBuildings } from '../../../city-improvement/lib/buildings';
import { growthLimit } from '../../../city-improvement/lib/growthLimit';

export const getRules = (
  game: Pick<
    Game,
    | 'cityImprovements'
    | 'landMasses'
    | 'playerResearch'
    | 'rules'
    | 'terrainFeatures'
  >
): FoodStorage[] => [
  new FoodStorage(
    'civ3-city:city/food-storage/grow',
    new Criterion((cityGrowth: CityGrowth): boolean =>
      hasFoodToGrow(cityGrowth)
    ),
    new Effect((cityGrowth: CityGrowth): void => {
      // Kept full, so it grows as soon as it can.
      if (growthLimit(cityGrowth, game) !== null) {
        cityGrowth.progress().set(cityGrowth.cost().value(), 'growth-limit');

        return;
      }

      cityGrowth.grow();

      // Longevity's second citizen, if there's room for one.
      if (
        activeBuildings(cityGrowth.city(), game).some(
          ({ entry }) => entry.growsByTwo
        ) &&
        growthLimit(cityGrowth, game) === null
      ) {
        cityGrowth.grow();
      }
    })
  ),
  new FoodStorage(
    'civ3-city:city/food-storage/exhausted',
    new Criterion((cityGrowth: CityGrowth): boolean =>
      isFoodExhausted(cityGrowth)
    ),
    new Effect((cityGrowth: CityGrowth): void =>
      exhaustFood(cityGrowth, game.rules)
    )
  ),
];

export default getRules;
