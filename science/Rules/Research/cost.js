'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = void 0;
const cost_1 = require('../../lib/cost');
const RuleIds_1 = require('../../RuleIds');
const Cost_1 = require('@civ-clone/core-science/Rules/Cost');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const getRules = (context = cost_1.defaultCostContext) => [
  new Cost_1.default(
    RuleIds_1.COST_RULE,
    new Effect_1.default((advance, playerResearch) =>
      (0, cost_1.researchCost)(advance, playerResearch, context)
    )
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map
