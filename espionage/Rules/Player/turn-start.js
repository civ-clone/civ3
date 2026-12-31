"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const missions_1 = require("../../lib/missions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SpiesWatchedFor_1 = require("../../Records/SpiesWatchedFor");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/** Each turn, some who caught a spy being planted stop looking out for the next. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-espionage:player/turn-start/watch-ends', new Effect_1.default((player) => game.interactions
        .getByPlayer(player)
        .filter((interaction) => interaction instanceof SpiesWatchedFor_1.default &&
        interaction.holder() === player &&
        game.rng() * 100 < missions_1.CHANCE_WATCH_ENDS)
        .forEach((interaction) => game.interactions.unregister(interaction)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map