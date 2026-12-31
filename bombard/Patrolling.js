"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Patrolling = void 0;
const Busy_1 = require("@civ-clone/core-unit/Rules/Busy");
const BusyRegistry_1 = require("@civ-clone/core-unit/BusyRegistry");
/** What an aircraft on air superiority is doing, until it is given other orders. */
class Patrolling extends Busy_1.default {
}
exports.Patrolling = Patrolling;
// So that one saved on patrol is still on it when the save is loaded.
BusyRegistry_1.instance.register(Patrolling, () => new Patrolling());
exports.default = Patrolling;
//# sourceMappingURL=Patrolling.js.map