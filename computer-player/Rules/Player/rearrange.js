"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const workTiles_1 = require("../../lib/workTiles");
/**
 * The shared computer players find work for a new citizen, and never move one: here, every city places them afresh as its
 *  player's turn starts, for what it needs now and by the tiles found or worked on since.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ3-computer-player:player/turn-start/rearrange', 
    // After every city's state is settled for the turn, which is `Low`.
    new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => game.cities
        .getByPlayer(player)
        .forEach((city) => (0, workTiles_1.default)(city, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=rearrange.js.map