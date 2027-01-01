"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.WEALTH_SHIELDS_WITH_ECONOMICS = exports.WEALTH_SHIELDS = void 0;
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const BuildingHeld_1 = require("@civ-clone/core-city-build/Rules/BuildingHeld");
const CityImprovements_1 = require("../../CityImprovements");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Advances_1 = require("../../../science/Advances");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const described_1 = require("../../lib/described");
const options = { idPrefix: 'civ3-city-improvement' };
/** How many shields Wealth turns into a gold, before and after its player learns Economics. */
exports.WEALTH_SHIELDS = 4, exports.WEALTH_SHIELDS_WITH_ECONOMICS = 2;
/** Wealth never completes: each turn's shields become gold, and what is left over is kept for the next. */
const getRules = (game) => [
    ...(0, capitalizationRules_1.capitalizationCost)(options),
    ...(0, capitalizationRules_1.capitalizationHold)(options),
    new BuildingHeld_1.default('civ3-city-improvement:city/building-held/wealth', new Criterion_1.default((cityBuild, item) => (0, capitalizationRules_1.isCapitalization)(item)), new Effect_1.default((cityBuild) => {
        const player = cityBuild.city().player(), shields = cityBuild.progress().value(), rate = game.playerResearch.getByPlayer(player).completed(Advances_1.Economics)
            ? exports.WEALTH_SHIELDS_WITH_ECONOMICS
            : exports.WEALTH_SHIELDS, gold = Math.floor(shields / rate);
        if (gold < 1) {
            return;
        }
        cityBuild.progress().set(shields - gold * rate, 'wealth');
        game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).add(gold);
    }), new Description_1.default(...(0, described_1.describedWealth)(CityImprovements_1.Capitalization, exports.WEALTH_SHIELDS, exports.WEALTH_SHIELDS_WITH_ECONOMICS))),
    ...(0, capitalizationRules_1.capitalizationQueue)(options),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=capitalization.js.map