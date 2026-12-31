"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bombard = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Bombarded_1 = require("./Rules/Bombarded");
const Patrolling_1 = require("./Patrolling");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
/** Fires on a tile, from up to the unit's range away. It stays where it is. */
class Bombard extends Action_1.default {
    perform() {
        const unit = this.unit(), moves = unit.moves();
        // It is on other orders now.
        if (unit.busy() instanceof Patrolling_1.default) {
            unit.setBusy();
        }
        moves.subtract(Math.min(1, moves.value()), this.constructor.name);
        this.ruleRegistry().process(Bombarded_1.default, unit, this.to(), this);
        if (!unit.destroyed()) {
            this.ruleRegistry().process(Moved_1.default, unit, this);
        }
    }
}
exports.Bombard = Bombard;
exports.default = Bombard;
//# sourceMappingURL=Bombard.js.map