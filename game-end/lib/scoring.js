"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rating = exports.victoryBonus = exports.RETIREMENT_WARNING_YEARS = exports.endYear = exports.END_YEAR = void 0;
const levels_1 = require("../../difficulty/data/levels");
/** The year the game ends in. */
exports.END_YEAR = 2050;
/** The year the game ends in, at every level. */
const endYear = () => exports.END_YEAR;
exports.endYear = endYear;
/** How many years before the end the leader is warned. */
exports.RETIREMENT_WARNING_YEARS = 20;
/** What winning in `year` adds to a score at `level`: more the sooner it comes. */
const victoryBonus = (year, level) => Math.max(0, exports.END_YEAR - year) * (level + 1);
exports.victoryBonus = victoryBonus;
/** A rating out of about 100 for a score, taking the level out of it again. */
const rating = (score, level) => Math.floor(score / (20 * (Math.min(level, levels_1.levels.length - 1) + 1)));
exports.rating = rating;
//# sourceMappingURL=scoring.js.map