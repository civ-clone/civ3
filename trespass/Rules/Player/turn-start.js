"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const telling_1 = require("../../lib/telling");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const ToldToLeave_1 = require("../../Records/ToldToLeave");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const trespassers_1 = require("../../lib/trespassers");
const getRules = (game) => {
    const told = (player) => game.interactions
        .getByPlayer(player)
        .filter((interaction) => interaction instanceof ToldToLeave_1.default);
    return [
        new TurnStart_1.default('civ3-trespass:player/turn-start/forget-who-left', new Effect_1.default((player) => told(player)
            .filter((record) => record.holder() === player &&
            (0, trespassers_1.trespassersOn)(player, record.trespasser(), game).length === 0)
            .forEach((record) => game.interactions.unregister(record)))),
        // After all that a turn starts with, so that those who leave have moved for the turn.
        new TurnStart_1.default('civ3-trespass:player/turn-start/answer-orders', new Priorities_1.Low(), 
        // One at a time: a person is asked about each.
        new Effect_1.default((player) => {
            void told(player)
                .filter((record) => record.trespasser() === player && record.isOrder())
                .reduce((before, record) => before.then(() => (0, telling_1.answerOrder)(player, record.holder(), game)), Promise.resolve());
        })),
        new TurnStart_1.default('civ3-trespass:player/turn-start/tell-to-leave', new Priorities_1.Low(), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => game.players
            .entries()
            .filter((other) => other !== player)
            .forEach((other) => (0, telling_1.tellToLeave)(player, other, game)))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map