"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Reconnaissance = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Patrolling_1 = require("./Patrolling");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Reconnoitred_1 = require("./Rules/Reconnoitred");
/** Flies over a tile to see what is there, and back to where it is based. */
class Reconnaissance extends Action_1.default {
    perform() {
        const unit = this.unit();
        // It is on other orders now.
        if (unit.busy() instanceof Patrolling_1.default) {
            unit.setBusy();
        }
        unit.moves().set(0);
        this.ruleRegistry().process(Reconnoitred_1.default, unit, this.to(), this);
        if (!unit.destroyed()) {
            this.ruleRegistry().process(Moved_1.default, unit, this);
        }
    }
}
exports.Reconnaissance = Reconnaissance;
exports.default = Reconnaissance;
//# sourceMappingURL=Reconnaissance.js.map