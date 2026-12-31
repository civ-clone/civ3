"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toGovernment = void 0;
const Governments_1 = require("../../government/Governments");
const advanceTable_1 = require("../../science/advanceTable");
const governmentTable_1 = require("../../government/governmentTable");
// What each needs, with all its era waits for: the advances of the eras before it that aren't optional.
const needs = new Map(advanceTable_1.advanceTable.map((entry) => [
    entry.advance,
    [
        ...entry.needs,
        ...advanceTable_1.advanceTable
            .filter(({ era, optional }) => era < entry.era && !optional)
            .map(({ advance }) => advance),
    ],
]));
/** What leads to `advance`, and itself, that `known` hasn't got. */
const missing = (advance, known, found = new Set()) => {
    var _a;
    if (!known(advance) && !found.has(advance)) {
        found.add(advance);
        (_a = needs.get(advance)) === null || _a === void 0 ? void 0 : _a.forEach((needed) => missing(needed, known, found));
    }
    return found;
};
/** What `research` lacks for the nearest government to come after Despotism: nothing, once it knows one. */
const toGovernment = (research) => {
    const known = (advance) => research.completed(advance);
    return governmentTable_1.governmentTable
        .filter(({ advance, government }) => government !== Governments_1.Despotism && advance !== undefined)
        .map(({ advance }) => missing(advance, known))
        .reduce((nearest, other) => (other.size < nearest.size ? other : nearest));
};
exports.toGovernment = toGovernment;
exports.default = exports.toGovernment;
//# sourceMappingURL=toGovernment.js.map