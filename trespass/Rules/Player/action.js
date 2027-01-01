"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const PlayerActions_1 = require("../../PlayerActions");
const telling_1 = require("../../lib/telling");
/** Everybody a player can tell to get off its land. */
const getRules = (game) => [
    new Action_1.default('civ3-trespass:player/action/tell-to-leave', new Priorities_1.Low(), new Effect_1.default((player) => game.players
        .entries()
        .filter((other) => other !== player && (0, telling_1.canTell)(player, other, game))
        .map((other) => new PlayerActions_1.TellToLeave(player, other)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map