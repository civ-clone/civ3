"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const standing_1 = require("../../../diplomacy/lib/standing");
const mobilise_1 = require("../../lib/mobilise");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Mobilisation_1 = require("../../Mobilisation");
/** An enemy that is no more ends it as a peace does. First, while it is still known who was at war with them. */
const getRules = (game) => [
    new Defeated_1.default('civ3-mobilisation:player/defeated/demobilise', new High_1.default(), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player)), new Effect_1.default((player) => game
        .extension(Mobilisation_1.mobilisations)
        .entries()
        .map((mobilisation) => mobilisation.player())
        .filter((other) => other === player ||
        (0, standing_1.atWar)({ interactionRegistry: game.interactions }, other, player))
        .forEach((other) => (0, mobilise_1.demobilise)(other, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map