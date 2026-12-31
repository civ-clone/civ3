"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eraIndex = exports.eraWith = exports.eraOf = exports.requiredToLeave = exports.eras = void 0;
const advanceTable_1 = require("../advanceTable");
/** The four eras, in order: what the renderer calls each. */
exports.eras = ['ancient', 'medieval', 'industrial', 'modern'];
const eraOfAdvance = new Map(advanceTable_1.advanceTable.map(({ advance, era }) => [advance, era]));
/** The advances a player needs to leave `era`: every one that isn't optional. */
const requiredToLeave = (era) => advanceTable_1.advanceTable
    .filter((entry) => entry.era === era && !entry.optional)
    .map(({ advance }) => advance);
exports.requiredToLeave = requiredToLeave;
/** The era of an advance, by its index in `eras`: the first, for one the table doesn't have. */
const eraOf = (advance) => { var _a; return (_a = eraOfAdvance.get(advance)) !== null && _a !== void 0 ? _a : 0; };
exports.eraOf = eraOf;
/**
 * The era somebody who knows `known` is in, by its index in `eras`: the first they haven't every required advance of, or
 *  the latest they know an advance of, should they have been given one from further on.
 */
const eraWith = (known) => {
    const unfinished = exports.eras.findIndex((_, era) => (0, exports.requiredToLeave)(era).some((advance) => !known.includes(advance)));
    return Math.max(unfinished === -1 ? exports.eras.length - 1 : unfinished, ...known.map(exports.eraOf));
};
exports.eraWith = eraWith;
/** The era `playerResearch`'s player is in. */
const eraIndex = (playerResearch) => (0, exports.eraWith)(playerResearch
    .complete()
    .map((advance) => advance.sourceClass()));
exports.eraIndex = eraIndex;
//# sourceMappingURL=era.js.map