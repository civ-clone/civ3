"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Changed_1 = require("@civ-clone/core-government/Rules/Changed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Vendetta_1 = require("@civ-clone/library-diplomacy/Declarations/Vendetta");
const getRules = (dependencies) => [
    new Changed_1.default('civ3-diplomacy:player/government-changed/forget-vendettas', new Effect_1.default((player) => dependencies.interactionRegistry
        .getByPlayer(player)
        .filter((interaction) => interaction instanceof Vendetta_1.default &&
        interaction.active() &&
        interaction.holder() === player)
        .forEach((vendetta) => vendetta.expire()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=government-changed.js.map