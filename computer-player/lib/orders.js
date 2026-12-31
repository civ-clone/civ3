"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.goTo = exports.order = void 0;
const Actions_1 = require("../../unit/Actions");
const stateOf = (unit) => [
    unit.tile(),
    unit.moves().value(),
    unit.active(),
    unit.busy(),
    unit.destroyed(),
];
/** Gives `unit` an order, and says whether it changed anything: one that did nothing would be given again and again. */
const order = (unit, to, Type) => {
    const action = unit
        .actions(to)
        .find((candidate) => candidate instanceof Type);
    if (action === undefined) {
        return false;
    }
    const before = stateOf(unit);
    unit.action(action);
    return stateOf(unit).some((value, index) => value !== before[index]);
};
exports.order = order;
/** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
const goTo = (unit, to) => (0, exports.order)(unit, to, unit.tile().isNeighbourOf(to) ? Actions_1.Move : Actions_1.GoTo);
exports.goTo = goTo;
//# sourceMappingURL=orders.js.map