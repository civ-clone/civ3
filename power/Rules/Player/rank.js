"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const rank_1 = require("@civ-clone/base-power/lib/rank");
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const PlayerTreasuryRegistry_1 = require("@civ-clone/core-treasury/PlayerTreasuryRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const advanceCount_1 = require("@civ-clone/core-science/advanceCount");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const Rank_1 = require("@civ-clone/core-power/Rules/Rank");
const getRules = (cityRegistry = CityRegistry_1.instance, cityGrowthRegistry = CityGrowthRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, playerTreasuryRegistry = PlayerTreasuryRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new Rank_1.default('civ3-power:player/rank/gold', new Effect_1.default((0, rank_1.treasuryTerm)(Gold_1.default, 32, playerTreasuryRegistry))),
    new Rank_1.default('civ3-power:player/rank/citizens', new Effect_1.default((0, rank_1.citizensTerm)(8, cityRegistry, cityGrowthRegistry))),
    new Rank_1.default('civ3-power:player/rank/advances', new Effect_1.default((player) => {
        // A player with no research (yet) scores 0; only that lookup is caught, so a failing `AdvanceCount` rule throws.
        let playerResearch;
        try {
            playerResearch = playerResearchRegistry.getByPlayer(player);
        }
        catch (e) {
            return 0;
        }
        return (0, advanceCount_1.default)(playerResearch, ruleRegistry) + 1;
    })),
    new Rank_1.default('civ3-power:player/rank/units', new Effect_1.default((0, rank_1.unitCostTerm)(10, unitRegistry, ruleRegistry))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=rank.js.map