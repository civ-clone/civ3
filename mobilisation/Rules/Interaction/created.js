"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const War_1 = require("@civ-clone/base-diplomacy-declaration-war/War");
const mobilise_1 = require("../../lib/mobilise");
/** A peace that ends a war with anybody, whoever else is still fought, ends it. The one civilizations meet in doesn't. */
const getRules = (game) => [
    new Created_1.default('civ3-mobilisation:interaction/created/demobilise', new Criterion_1.default((interaction) => interaction instanceof Peace_1.default), new Effect_1.default((interaction) => {
        const [player, other] = interaction.players();
        const earlier = game.interactions.getByPlayers(player, other);
        // A war that began with an attack was never declared: what it left is the peace it ended.
        if (!earlier.some((each) => each instanceof Peace_1.default && each.active()) &&
            earlier.some((each) => each instanceof Peace_1.default || each instanceof War_1.default)) {
            [player, other].forEach((signatory) => (0, mobilise_1.demobilise)(signatory, game));
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map