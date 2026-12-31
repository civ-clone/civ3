"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const SendAgent_1 = require("../../PlayerActions/SendAgent");
const orders_1 = require("../../lib/orders");
/** Everybody a player has somebody to send against. What they can do there, and for how much, is asked for as it's wanted. */
const getRules = (game) => [
    new Action_1.default('civ3-espionage:player/action/send-agent', new Priorities_1.Low(), new Effect_1.default((player) => game.players
        .entries()
        .filter((rival) => (0, orders_1.canSendAgent)(player, rival, game))
        .map((rival) => new SendAgent_1.default(player, rival)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map