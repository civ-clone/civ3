"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AidGiven = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/**
 * `helper` was called on to help `helped`, who `against` attacked at home. Kept until either makes peace with `against`:
 *  for `helper` to do so first is to go back on their pact (`lib/protection`).
 */
class AidGiven extends RelationRecord_1.default {
    constructor(helper, helped, against, ...args) {
        super(helper, helped, ...args);
        this._against = against;
        this.addKey('against');
    }
    against() {
        return this._against;
    }
    helped() {
        return this.players()[1];
    }
    helper() {
        return this.players()[0];
    }
    value() {
        return 1;
    }
}
exports.AidGiven = AidGiven;
exports.default = AidGiven;
//# sourceMappingURL=AidGiven.js.map