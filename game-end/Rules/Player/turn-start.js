"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const callElection_1 = require("../../lib/callElection");
const askForVote_1 = require("../../lib/askForVote");
/**
 * A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one: not by those
 *  who play on once the game is won, whom no vote could elect.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ3-game-end:player/turn-start/call-election', new Criterion_1.default(() => game.gameResult.get() === null), new Effect_1.default((player) => {
        (0, callElection_1.default)(player, game).catch(console.error);
    })),
    new TurnStart_1.default('civ3-game-end:player/turn-start/vote', new Criterion_1.default(() => game.gameResult.get() === null), new Effect_1.default((player) => {
        (0, askForVote_1.default)(player, game).catch(console.error);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map