"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ1Distance = exports.stepsBetween = exports.longerPlusHalfShorter = void 0;
/** The longer axis plus half the shorter, rounded down. */
const longerPlusHalfShorter = ([longer, shorter]) => longer + Math.floor(shorter / 2);
exports.longerPlusHalfShorter = longerPlusHalfShorter;
/** How many steps apart two tiles are along each axis, the longer first, or `null` on a grid without two. */
const stepsBetween = (from, to) => {
    const map = from.map(), topology = typeof map.topology === 'function' ? map.topology() : null, inOrder = (dx, dy) => [
        Math.max(dx, dy),
        Math.min(dx, dy),
    ];
    if (topology && typeof topology.logicalDelta === 'function') {
        const delta = topology.logicalDelta(from.x(), from.y(), to.x(), to.y());
        return delta ? inOrder(Math.abs(delta[0]), Math.abs(delta[1])) : null;
    }
    const width = map.width(), height = map.height(), directX = Math.abs(from.x() - to.x()), directY = Math.abs(from.y() - to.y());
    return inOrder(Math.min(directX, width - directX), Math.min(directY, height - directY));
};
exports.stepsBetween = stepsBetween;
const civ1Distance = (from, to) => {
    const steps = (0, exports.stepsBetween)(from, to);
    return steps === null
        ? from.map().topology().distance(from.x(), from.y(), to.x(), to.y())
        : (0, exports.longerPlusHalfShorter)(steps);
};
exports.civ1Distance = civ1Distance;
exports.default = exports.civ1Distance;
//# sourceMappingURL=civ1Distance.js.map