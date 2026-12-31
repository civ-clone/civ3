"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const askForVote_1 = require("../../lib/askForVote");
/** A person is asked for their vote as their turn starts. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-game-end:player/turn-start/vote', new Effect_1.default((player) => {
        void (0, askForVote_1.default)(player, game.turn.value(), game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map