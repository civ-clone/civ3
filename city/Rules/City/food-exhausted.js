"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const famine_1 = require("@civ-clone/base-city-lifecycle/lib/famine");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FoodExhausted_1 = require("@civ-clone/core-city-growth/Rules/FoodExhausted");
const Yields_1 = require("../../Yields");
// The first unit the city feeds, in the order its units were built (Settlers, in Civ1), or `null`.
const foodSupportedUnit = (cityGrowth) => (0, famine_1.foodSupportedUnit)(cityGrowth, Yields_1.UnitSupportFood);
const getRules = (engine = Engine_1.instance) => [
    new FoodExhausted_1.default('civ3-city:city/food-exhausted/emit', new Criterion_1.default((cityGrowth) => cityGrowth.size() > 1 || foodSupportedUnit(cityGrowth) !== null), new Effect_1.default((cityGrowth) => {
        (0, famine_1.emitFoodStorageExhausted)(cityGrowth, foodSupportedUnit(cityGrowth), engine);
    })),
    // One, in place of a citizen, whatever the city's size.
    new FoodExhausted_1.default('civ3-city:city/food-exhausted/lose-food-supported-unit', new Criterion_1.default((cityGrowth) => foodSupportedUnit(cityGrowth) !== null), new Effect_1.default((cityGrowth) => (0, famine_1.loseFoodSupportedUnit)(cityGrowth, Yields_1.UnitSupportFood))),
    new FoodExhausted_1.default('civ3-city:city/food-exhausted/shrink', new Criterion_1.default((cityGrowth) => 
    // The last citizen never starves, so a city isn't lost to hunger.
    cityGrowth.size() > 1 && foodSupportedUnit(cityGrowth) === null), new Effect_1.default((cityGrowth) => (0, famine_1.shrinkFromFamine)(cityGrowth))),
    // Either way.
    new FoodExhausted_1.default('civ3-city:city/food-exhausted/empty-food-store', new Effect_1.default((cityGrowth) => (0, famine_1.emptyFoodStore)(cityGrowth))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=food-exhausted.js.map