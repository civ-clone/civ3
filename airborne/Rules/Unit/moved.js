"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const drops_1 = require("../../lib/drops");
const Airlift_1 = require("@civ-clone/base-unit-action-airlift/Airlift");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Paradrop_1 = require("@civ-clone/base-unit-action-paradrop/Paradrop");
const steps_1 = require("../../../unit/lib/steps");
/** One that is dropped does no more that turn, and the Helicopter that took it, if one did, has room for one less. */
const getRules = (game) => [
    // Whoever is flown off a ship is aboard it no longer.
    new Moved_1.default('civ3-airborne:unit/moved/off-ship', new Criterion_1.default((unit, action) => action instanceof Paradrop_1.Paradrop || action instanceof Airlift_1.Airlift), new Criterion_1.default((unit) => game.transports.hasUnit(unit)), new Effect_1.default((unit) => {
        game.transports.getByUnit(unit).transport().unload(unit);
        if (unit.busy() instanceof Stowed_1.default) {
            unit.setBusy();
        }
    })),
    new Moved_1.default('civ3-airborne:unit/moved/dropped', new Criterion_1.default((unit, action) => action instanceof Paradrop_1.Paradrop), new Effect_1.default((unit, action) => {
        const from = action.from(), distance = (0, steps_1.default)(from, action.to());
        if (!(0, drops_1.canJump)(unit, from, distance, game)) {
            const helicopter = (0, drops_1.helicopterFor)(unit, from, distance, game);
            if (helicopter !== null) {
                drops_1.lifts.add(helicopter, game);
            }
        }
        unit.moves().set(0);
        unit.setActive(false);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map