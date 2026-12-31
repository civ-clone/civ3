"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoughtRecord = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
class FoughtRecord extends RelationRecord_1.default {
    constructor(fighter, foe, ...args) {
        super(fighter, foe, ...args);
    }
    fighter() {
        return this.players()[0];
    }
    foe() {
        return this.players()[1];
    }
    value() {
        return 1;
    }
}
exports.FoughtRecord = FoughtRecord;
exports.default = FoughtRecord;
//# sourceMappingURL=FoughtRecord.js.map