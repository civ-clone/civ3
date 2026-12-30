"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.yearOf = exports.calendar = exports.START_YEAR = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Year_1 = require("@civ-clone/core-game-year/Rules/Year");
/** The year of the first turn: 4000 BC. */
exports.START_YEAR = -4000;
/** How many turns take how many years each, one after another. */
exports.calendar = [
    [25, 50],
    [25, 40],
    [40, 25],
    [50, 20],
    [100, 10],
    [100, 5],
    [100, 2],
    [Infinity, 1],
];
/** The year of `turn`, the first being 1. */
const yearOf = (turn) => {
    let left = Math.max(0, turn - 1), year = exports.START_YEAR;
    for (const [turns, years] of exports.calendar) {
        const passed = Math.min(left, turns);
        year += passed * years;
        left -= passed;
        if (left === 0) {
            break;
        }
    }
    return year;
};
exports.yearOf = yearOf;
const getRules = () => [
    new Year_1.default('civ3-game-year:turn/year/calendar', new Effect_1.default(exports.yearOf)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=year.js.map