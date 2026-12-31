"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildBarricade = exports.BuildingBarricade = void 0;
const Barricade_1 = require("../world/Barricade");
const Busy_1 = require("@civ-clone/core-unit/Rules/Busy");
const DelayedAction_1 = require("@civ-clone/core-unit/DelayedAction");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const MovementCost_1 = require("@civ-clone/core-unit/Rules/MovementCost");
const registerDelayedAction_1 = require("@civ-clone/core-unit/registerDelayedAction");
const COMPLETE = 'civ3-unit:build-barricade:complete';
class BuildingBarricade extends Busy_1.default {
}
exports.BuildingBarricade = BuildingBarricade;
/** Turns the Fortress on the unit's own tile into a Barricade, as `BuildFortress` builds a Fortress. */
class BuildBarricade extends DelayedAction_1.default {
    perform() {
        const [cost] = this.ruleRegistry()
            .process(MovementCost_1.default, this.unit(), this)
            .sort((a, b) => b - a);
        super.perform(cost || 0, COMPLETE, BuildingBarricade);
        this.ruleRegistry().process(Moved_1.default, this.unit(), this);
    }
    static complete(action) {
        new Barricade_1.default(action.from(), action.ruleRegistry());
    }
}
exports.BuildBarricade = BuildBarricade;
(0, registerDelayedAction_1.default)({
    BusyRule: BuildingBarricade,
    handler: COMPLETE,
    // Built from the game the unit is loaded into, so that finishing after a load writes where that game looks.
    action: (unit, context) => new BuildBarricade(unit.tile(), unit.tile(), unit, context.rules, context.turn, context.pendingEffects),
    complete: (unit, pendingEffect, action) => BuildBarricade.complete(action),
});
exports.default = BuildBarricade;
//# sourceMappingURL=BuildBarricade.js.map