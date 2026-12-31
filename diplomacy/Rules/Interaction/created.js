"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const War_1 = require("@civ-clone/base-diplomacy-declaration-war/War");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const declareWar_1 = require("../../lib/declareWar");
const warCall_1 = require("../../lib/warCall");
const getRules = (dependencies) => [
    // Civilizations meet in peace, and stay in it until one of them declares war.
    new Created_1.default('civ3-diplomacy:interaction/created/meets-in-peace', new Criterion_1.default((interaction) => interaction instanceof Contact_1.default), new Criterion_1.default((interaction) => !interaction.players().some(isBarbarian_1.default)), 
    // Not where one has declared war on the other already.
    new Criterion_1.default((interaction) => {
        const [player, other] = interaction.players();
        return !dependencies.interactionRegistry
            .getByPlayers(player, other)
            .some((other) => other instanceof War_1.default && other.active());
    }), new Effect_1.default((interaction) => {
        const [player, other] = interaction.players();
        (0, declareWar_1.makePeace)(dependencies, player, other);
    })),
    new Created_1.default('civ3-diplomacy:interaction/created/peace-clears-fought', new Criterion_1.default((interaction) => interaction instanceof Peace_1.default), new Effect_1.default((interaction) => {
        const [player, other] = interaction.players();
        (0, warCall_1.forgetFought)(dependencies, player, other);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map