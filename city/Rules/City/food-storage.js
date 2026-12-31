'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = void 0;
const foodStorage_1 = require('@civ-clone/base-city-lifecycle/lib/foodStorage');
const Criterion_1 = require('@civ-clone/core-rule/Criterion');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const FoodStorage_1 = require('@civ-clone/core-city-growth/Rules/FoodStorage');
const buildings_1 = require('../../../city-improvement/lib/buildings');
const growthLimit_1 = require('../../../city-improvement/lib/growthLimit');
const getRules = (game) => [
  new FoodStorage_1.default(
    'civ3-city:city/food-storage/grow',
    new Criterion_1.default((cityGrowth) =>
      (0, foodStorage_1.hasFoodToGrow)(cityGrowth)
    ),
    new Effect_1.default((cityGrowth) => {
      // Kept full, so it grows as soon as it can.
      if ((0, growthLimit_1.growthLimit)(cityGrowth, game) !== null) {
        cityGrowth.progress().set(cityGrowth.cost().value(), 'growth-limit');
        return;
      }
      cityGrowth.grow();
      // Longevity's second citizen, if there's room for one.
      if (
        (0, buildings_1.activeBuildings)(cityGrowth.city(), game).some(
          ({ entry }) => entry.growsByTwo
        ) &&
        (0, growthLimit_1.growthLimit)(cityGrowth, game) === null
      ) {
        cityGrowth.grow();
      }
    })
  ),
  new FoodStorage_1.default(
    'civ3-city:city/food-storage/exhausted',
    new Criterion_1.default((cityGrowth) =>
      (0, foodStorage_1.isFoodExhausted)(cityGrowth)
    ),
    new Effect_1.default((cityGrowth) =>
      (0, foodStorage_1.exhaustFood)(cityGrowth, game.rules)
    )
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=food-storage.js.map
