import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  LandMassRegistry,
  instance as landMassRegistryInstance,
} from '@civ-clone/core-world/LandMassRegistry';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../advanceTable';
import { costFactor } from '../../difficulty/level';
import currentWorld from '../../world/lib/currentWorld';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import isHuman from '../../difficulty/isHuman';
import worldSizeOf from '../../world/lib/worldSize';

/** What each Future Technology costs, on the same scale as the rest. */
export const FUTURE_TECHNOLOGY_COST = 400;

const costs = new Map<typeof Advance, number>(
  advanceTable.map(({ advance, cost }) => [advance, cost])
);

/** The numbers an advance's price is worked out from. */
export type CostTerms = {
  /** The advance's own cost. */
  cost: number;
  /** The world size's rate. */
  techRate: number;
  /** What this player pays, in tenths. */
  factor: number;
  /** How many civilizations are left, and how many of those the player has met know the advance. */
  civilizations: number;
  knownBy: number;
};

/**
 * The price in beakers: less the more of the civilizations a player has met know it already. In whole numbers, as a share
 *  such as 6/7 worked out first can come to a beaker less.
 */
export const priceOf = ({
  cost,
  techRate,
  factor,
  civilizations,
  knownBy,
}: CostTerms): number => {
  const alive = 7 * Math.max(civilizations, 1),
    scaled = Math.floor((10 * cost * (alive - 4 * knownBy)) / alive);

  return Math.max(1, Math.floor((techRate * scaled * factor) / 1000));
};

/** What a price is read from: the players, whom each has met, what they know, the level and the world. */
export type CostContext = {
  clientRegistry: ClientRegistry;
  gameDifficultyRegistry: GameDifficultyRegistry;
  interactionRegistry: InteractionRegistry;
  landMassRegistry: LandMassRegistry;
  playerRegistry: PlayerRegistry;
  playerResearchRegistry: PlayerResearchRegistry;
  ruleRegistry: RuleRegistry;
};

export const defaultCostContext: CostContext = {
  clientRegistry: clientRegistryInstance,
  gameDifficultyRegistry: gameDifficultyRegistryInstance,
  interactionRegistry: interactionRegistryInstance,
  landMassRegistry: landMassRegistryInstance,
  playerRegistry: playerRegistryInstance,
  playerResearchRegistry: playerResearchRegistryInstance,
  ruleRegistry: ruleRegistryInstance,
};

/** What `advance` costs `playerResearch`'s player now. */
export const researchCost = (
  advance: typeof Advance,
  playerResearch: PlayerResearch,
  context: CostContext = defaultCostContext
): number => {
  const player = playerResearch.player(),
    // Not whoever an add-on keeps out of the contest, as its city states are.
    counted = civilizations(
      context.playerRegistry.entries(),
      context.ruleRegistry
    ),
    knownBy = context.playerResearchRegistry
      .entries()
      .filter(
        (research: PlayerResearch): boolean =>
          research.player() !== player &&
          counted.includes(research.player()) &&
          research.completed(advance) &&
          context.interactionRegistry
            .getByPlayers(player, research.player())
            .some(
              (interaction): boolean =>
                interaction instanceof Contact ||
                interaction instanceof Negotiation
            )
      ).length;

  return priceOf({
    cost: costs.get(advance) ?? FUTURE_TECHNOLOGY_COST,
    techRate: worldSizeOf(currentWorld(context.landMassRegistry)).techRate,
    factor: costFactor(
      context.gameDifficultyRegistry,
      isHuman(player, context.clientRegistry)
    ),
    civilizations: counted.length,
    knownBy,
  });
};
