import { CostContext, defaultCostContext, researchCost } from '../../lib/cost';
import Advance from '@civ-clone/core-science/Advance';
import { COST_RULE } from '../../RuleIds';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';

export const getRules = (context: CostContext = defaultCostContext): Cost[] => [
  new Cost(
    COST_RULE,
    new Effect(
      (advance: typeof Advance, playerResearch: PlayerResearch): number =>
        researchCost(advance, playerResearch, context)
    )
  ),
];

export default getRules;
