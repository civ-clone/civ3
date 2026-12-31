"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundColony = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Colony_1 = require("./Colony");
/** Workers settle where they stand, for good, to bring in what is there. */
class FoundColony extends Action_1.default {
    perform() {
        const workers = this.unit();
        new Colony_1.default(this.from(), workers.player(), this.ruleRegistry());
        workers.destroy();
    }
}
exports.FoundColony = FoundColony;
exports.default = FoundColony;
//# sourceMappingURL=FoundColony.js.map