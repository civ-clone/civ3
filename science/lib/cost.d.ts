import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/** The fewest and the most turns an advance takes. */
export declare const MIN_TURNS = 4;
export declare const MAX_TURNS = 50;
/** What each Future Technology costs, on the same scale as the rest. */
export declare const FUTURE_TECHNOLOGY_COST = 400;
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
export declare const priceOf: ({ cost, techRate, factor, civilizations, knownBy, }: CostTerms) => number;
/** What a price is read from: the players, whom each has met, what they know, the level and the world. */
export type CostContext = {
    clientRegistry: ClientRegistry;
    gameDifficultyRegistry: GameDifficultyRegistry;
    interactionRegistry: InteractionRegistry;
    landMassRegistry: LandMassRegistry;
    playerRegistry: PlayerRegistry;
    playerResearchRegistry: PlayerResearchRegistry;
};
export declare const defaultCostContext: CostContext;
/** What `advance` costs `playerResearch`'s player now. */
export declare const researchCost: (advance: typeof Advance, playerResearch: PlayerResearch, context?: CostContext) => number;
