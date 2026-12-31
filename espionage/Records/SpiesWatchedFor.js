"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpiesWatchedFor = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/** `holder` failed to plant a spy on `host`, who is on the lookout for another: none can be tried until that passes. */
class SpiesWatchedFor extends RelationRecord_1.default {
    constructor(holder, host, ...args) {
        super(holder, host, ...args);
    }
    holder() {
        return this.players()[0];
    }
    host() {
        return this.players()[1];
    }
    value() {
        return 1;
    }
}
exports.SpiesWatchedFor = SpiesWatchedFor;
exports.default = SpiesWatchedFor;
//# sourceMappingURL=SpiesWatchedFor.js.map