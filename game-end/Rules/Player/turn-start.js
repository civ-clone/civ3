"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const callElection_1 = require("../../lib/callElection");
const askForVote_1 = require("../../lib/askForVote");
/** A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-game-end:player/turn-start/call-election', new Effect_1.default((player) => {
        (0, callElection_1.default)(player, game).catch(console.error);
    })),
    new TurnStart_1.default('civ3-game-end:player/turn-start/vote', new Effect_1.default((player) => {
        (0, askForVote_1.default)(player, game).catch(console.error);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map