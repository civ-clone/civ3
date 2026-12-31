"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.votes = exports.Vote = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Whom a person votes for in the United Nations, on one turn's election. */
class Vote extends DataObject_1.default {
    constructor(voter, candidate, turn) {
        super();
        this._voter = voter;
        this._candidate = candidate;
        this._turn = turn;
        this.addKey('candidate', 'turn', 'voter');
    }
    candidate() {
        return this._candidate;
    }
    turn() {
        return this._turn;
    }
    voter() {
        return this._voter;
    }
}
exports.Vote = Vote;
/** The votes of the people who have been asked for one. */
exports.votes = (0, Extension_1.defineExtension)('civ3-game-end:votes', {
    create: () => new EntityRegistry_1.default(Vote),
    disposition: 'state',
});
exports.default = Vote;
//# sourceMappingURL=Vote.js.map