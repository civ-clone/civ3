"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.researchCost = exports.defaultCostContext = exports.priceOf = exports.FUTURE_TECHNOLOGY_COST = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const LandMassRegistry_1 = require("@civ-clone/core-world/LandMassRegistry");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const advanceTable_1 = require("../advanceTable");
const level_1 = require("../../difficulty/level");
const currentWorld_1 = require("../../world/lib/currentWorld");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Negotiation_1 = require("@civ-clone/core-diplomacy/Negotiation");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isHuman_1 = require("../../difficulty/isHuman");
const worldSize_1 = require("../../world/lib/worldSize");
/** What each Future Technology costs, on the same scale as the rest. */
exports.FUTURE_TECHNOLOGY_COST = 400;
const costs = new Map(advanceTable_1.advanceTable.map(({ advance, cost }) => [advance, cost]));
/**
 * The price in beakers: less the more of the civilizations a player has met know it already. In whole numbers, as a share
 *  such as 6/7 worked out first can come to a beaker less.
 */
const priceOf = ({ cost, techRate, factor, civilizations, knownBy, }) => {
    const alive = 7 * Math.max(civilizations, 1), scaled = Math.floor((10 * cost * (alive - 4 * knownBy)) / alive);
    return Math.max(1, Math.floor((techRate * scaled * factor) / 1000));
};
exports.priceOf = priceOf;
exports.defaultCostContext = {
    clientRegistry: ClientRegistry_1.instance,
    gameDifficultyRegistry: GameDifficultyRegistry_1.instance,
    interactionRegistry: InteractionRegistry_1.instance,
    landMassRegistry: LandMassRegistry_1.instance,
    playerRegistry: PlayerRegistry_1.instance,
    playerResearchRegistry: PlayerResearchRegistry_1.instance,
    ruleRegistry: RuleRegistry_1.instance,
};
/** What `advance` costs `playerResearch`'s player now. */
const researchCost = (advance, playerResearch, context = exports.defaultCostContext) => {
    var _a;
    const player = playerResearch.player(), 
    // Not whoever an add-on keeps out of the contest, as its city states are.
    counted = (0, civilizations_1.default)(context.playerRegistry.entries(), context.ruleRegistry), knownBy = context.playerResearchRegistry
        .entries()
        .filter((research) => research.player() !== player &&
        counted.includes(research.player()) &&
        research.completed(advance) &&
        context.interactionRegistry
            .getByPlayers(player, research.player())
            .some((interaction) => interaction instanceof Contact_1.default ||
            interaction instanceof Negotiation_1.default)).length;
    return (0, exports.priceOf)({
        cost: (_a = costs.get(advance)) !== null && _a !== void 0 ? _a : exports.FUTURE_TECHNOLOGY_COST,
        techRate: (0, worldSize_1.default)((0, currentWorld_1.default)(context.landMassRegistry)).techRate,
        factor: (0, level_1.costFactor)(context.gameDifficultyRegistry, (0, isHuman_1.default)(player, context.clientRegistry)),
        civilizations: counted.length,
        knownBy,
    });
};
exports.researchCost = researchCost;
//# sourceMappingURL=cost.js.map