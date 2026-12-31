"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnFree = void 0;
const advanceTable_1 = require("../advanceTable");
const costs = new Map(advanceTable_1.advanceTable.map(({ advance, cost }) => [advance, cost]));
/**
 * `research`'s player learns `count` advances for nothing, there and then: what they are learning first, then the dearest
 *  they could begin, or one by chance of those that `among` allows.
 */
const learnFree = (research, count = 1, { rng, among, } = {}) => {
    var _a;
    for (let given = 0; given < count; given++) {
        const current = research.researching(), open = research.available().filter(among !== null && among !== void 0 ? among : (() => true)), advance = among === undefined
            ? current !== null && current !== void 0 ? current : [...open].sort((a, b) => { var _a, _b; return ((_a = costs.get(b)) !== null && _a !== void 0 ? _a : 0) - ((_b = costs.get(a)) !== null && _b !== void 0 ? _b : 0); })[0]
            : open[Math.floor(((_a = rng === null || rng === void 0 ? void 0 : rng()) !== null && _a !== void 0 ? _a : 0) * open.length)];
        if (advance === undefined) {
            return;
        }
        research.addAdvance(advance);
    }
};
exports.learnFree = learnFree;
exports.default = exports.learnFree;
//# sourceMappingURL=freeAdvance.js.map