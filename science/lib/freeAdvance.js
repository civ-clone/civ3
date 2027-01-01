"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnFree = exports.costOf = void 0;
const freeAdvance_1 = require("@civ-clone/base-science-free-advance/freeAdvance");
const advanceTable_1 = require("../advanceTable");
const costs = new Map(advanceTable_1.advanceTable.map(({ advance, cost }) => [advance, cost]));
/** What an advance costs, before anything else tells. */
const costOf = (advance) => { var _a; return (_a = costs.get(advance)) !== null && _a !== void 0 ? _a : 0; };
exports.costOf = costOf;
/** `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice. */
const learnFree = (game, research, count = 1, among = null) => (0, freeAdvance_1.learnFree)(game, research, exports.costOf, { count, among });
exports.learnFree = learnFree;
exports.default = exports.learnFree;
//# sourceMappingURL=freeAdvance.js.map