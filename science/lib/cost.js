'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.researchCost =
  exports.defaultCostContext =
  exports.priceOf =
  exports.FUTURE_TECHNOLOGY_COST =
  exports.MAX_TURNS =
  exports.MIN_TURNS =
    void 0;
const ClientRegistry_1 = require('@civ-clone/core-client/ClientRegistry');
const GameDifficultyRegistry_1 = require('@civ-clone/core-difficulty/GameDifficultyRegistry');
const InteractionRegistry_1 = require('@civ-clone/core-diplomacy/InteractionRegistry');
const LandMassRegistry_1 = require('@civ-clone/core-world/LandMassRegistry');
const PlayerRegistry_1 = require('@civ-clone/core-player/PlayerRegistry');
const PlayerResearchRegistry_1 = require('@civ-clone/core-science/PlayerResearchRegistry');
const advanceTable_1 = require('../advanceTable');
const level_1 = require('../../difficulty/level');
const currentWorld_1 = require('../../world/lib/currentWorld');
const Contact_1 = require('@civ-clone/base-diplomacy-interaction-contact/Contact');
const Negotiation_1 = require('@civ-clone/core-diplomacy/Negotiation');
const isBarbarian_1 = require('@civ-clone/base-civilization-barbarian/isBarbarian');
const isHuman_1 = require('../../difficulty/isHuman');
const worldSize_1 = require('../../world/lib/worldSize');
/** The fewest and the most turns an advance takes. */
exports.MIN_TURNS = 4;
exports.MAX_TURNS = 50;
/** What each Future Technology costs, on the same scale as the rest. */
exports.FUTURE_TECHNOLOGY_COST = 400;
const costs = new Map(
  advanceTable_1.advanceTable.map(({ advance, cost }) => [advance, cost])
);
/**
 * The price in beakers: less the more of the civilizations a player has met know it already. In whole numbers, as a share
 *  such as 6/7 worked out first can come to a beaker less.
 */
const priceOf = ({ cost, techRate, factor, civilizations, knownBy }) => {
  const alive = 7 * Math.max(civilizations, 1),
    scaled = Math.floor((10 * cost * (alive - 4 * knownBy)) / alive);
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
};
/** What `advance` costs `playerResearch`'s player now. */
const researchCost = (
  advance,
  playerResearch,
  context = exports.defaultCostContext
) => {
  var _a;
  const player = playerResearch.player(),
    civilizations = context.playerRegistry
      .entries()
      .filter((other) => !(0, isBarbarian_1.default)(other)),
    knownBy = context.playerResearchRegistry
      .entries()
      .filter(
        (research) =>
          research.player() !== player &&
          civilizations.includes(research.player()) &&
          research.completed(advance) &&
          context.interactionRegistry
            .getByPlayers(player, research.player())
            .some(
              (interaction) =>
                interaction instanceof Contact_1.default ||
                interaction instanceof Negotiation_1.default
            )
      ).length;
  return (0, exports.priceOf)({
    cost:
      (_a = costs.get(advance)) !== null && _a !== void 0
        ? _a
        : exports.FUTURE_TECHNOLOGY_COST,
    techRate: (0, worldSize_1.default)(
      (0, currentWorld_1.default)(context.landMassRegistry)
    ).techRate,
    factor: (0, level_1.costFactor)(
      context.gameDifficultyRegistry,
      (0, isHuman_1.default)(player, context.clientRegistry)
    ),
    civilizations: civilizations.length,
    knownBy,
  });
};
exports.researchCost = researchCost;
//# sourceMappingURL=cost.js.map
