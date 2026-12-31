"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WarCall = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
class WarCall extends RelationRecord_1.default {
    constructor(caller, person, against, gold, negotiation, ...args) {
        super(caller, person, ...args);
        this._against = against;
        this._gold = gold;
        this._negotiation = negotiation;
        this.addKey('against', 'gold', 'negotiation');
    }
    against() {
        return this._against;
    }
    caller() {
        return this.players()[0];
    }
    gold() {
        return this._gold;
    }
    // The audience the call was made in; null while it waits for one.
    negotiation() {
        return this._negotiation;
    }
    person() {
        return this.players()[1];
    }
    value() {
        return 1;
    }
}
exports.WarCall = WarCall;
exports.default = WarCall;
//# sourceMappingURL=WarCall.js.map