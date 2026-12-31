'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = void 0;
const ClientRegistry_1 = require('@civ-clone/core-client/ClientRegistry');
const GameDifficultyRegistry_1 = require('@civ-clone/core-difficulty/GameDifficultyRegistry');
const Cost_1 = require('@civ-clone/core-city-growth/Rules/Cost');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const level_1 = require('../../../difficulty/level');
const size_1 = require('../../lib/size');
const isHuman_1 = require('../../../difficulty/isHuman');
// The food a city stores before it grows: by its class (town, city or metropolis), and for a computer player by what
//  its level pays.
const getRules = (
  gameDifficultyRegistry = GameDifficultyRegistry_1.instance,
  clientRegistry = ClientRegistry_1.instance
) => [
  new Cost_1.default(
    'civ3-city:city/growth-cost/food-box',
    new Effect_1.default((cityGrowth) =>
      Math.floor(
        ((0, size_1.foodBox)(cityGrowth.size()) *
          (0, level_1.costFactor)(
            gameDifficultyRegistry,
            (0, isHuman_1.default)(cityGrowth.city().player(), clientRegistry)
          )) /
          10
      )
    )
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=growth-cost.js.map
