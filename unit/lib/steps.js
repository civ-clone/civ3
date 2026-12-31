"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stepsBetween = void 0;
/** How many tiles there are from `from` to `to`, a diagonal step counting as one: what every range here is measured in. */
const stepsBetween = (from, to) => from.map().topology().steps(from.x(), from.y(), to.x(), to.y());
exports.stepsBetween = stepsBetween;
exports.default = exports.stepsBetween;
//# sourceMappingURL=steps.js.map