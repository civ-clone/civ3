"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askForVote = void 0;
const victory_1 = require("./victory");
const Vote_1 = require("../Vote");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const isHuman_1 = require("../../difficulty/isHuman");
/**
 * Asks a person who doesn't stand themself whom they vote for, or nobody, on a turn the United Nations do. They have
 *  until the turn is over, and vote for nobody if they don't say.
 */
const askForVote = async (voter, game) => {
    const turn = game.turn.value(), standing = (0, victory_1.standingOn)(turn, game), [client] = game.clients.getBy('player', voter);
    if (client === undefined ||
        !(0, isHuman_1.default)(voter, game.clients) ||
        standing.length === 0 ||
        standing.includes(voter)) {
        return;
    }
    const candidate = await client.chooseFromList(new ChoiceMeta_1.default([...standing, null], 'united-nations.vote')), cast = game.extension(Vote_1.votes);
    // Too late: that election is over, and there may be a vote in the next.
    if (game.turn.value() !== turn) {
        return;
    }
    cast.unregister(...cast.entries().filter((vote) => vote.voter() === voter));
    if (candidate !== null) {
        cast.register(new Vote_1.default(voter, candidate, turn));
    }
};
exports.askForVote = askForVote;
exports.default = exports.askForVote;
//# sourceMappingURL=askForVote.js.map