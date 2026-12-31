"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AirSuperiority = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Patrolling_1 = require("./Patrolling");
/** Keeps an aircraft ready to meet others that come to bomb what is near it. */
class AirSuperiority extends Action_1.default {
    perform() {
        const unit = this.unit();
        unit.setBusy(new Patrolling_1.default());
        unit.moves().set(0);
        unit.setActive(false);
        this.ruleRegistry().process(Moved_1.default, unit, this);
    }
}
exports.AirSuperiority = AirSuperiority;
exports.default = AirSuperiority;
//# sourceMappingURL=AirSuperiority.js.map