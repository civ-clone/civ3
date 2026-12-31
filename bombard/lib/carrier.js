"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.carrierFor = void 0;
const Types_1 = require("../../unit/Types");
/** The ship on `to` with room for `unit`, or `null`. */
const carrierFor = (unit, to, { units }) => {
    var _a;
    return (_a = units
        .getByTile(to)
        .find((other) => other instanceof Types_1.NavalTransport &&
        other.player() === unit.player() &&
        other.hasCapacity() &&
        other.canStow(unit))) !== null && _a !== void 0 ? _a : null;
};
exports.carrierFor = carrierFor;
exports.default = exports.carrierFor;
//# sourceMappingURL=carrier.js.map