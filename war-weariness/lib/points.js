"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.afterTurn = exports.percentFrom = exports.FALLS_AT = exports.RALLIED_PERCENT = exports.levelOf = exports.POINTS = void 0;
/** What each thing that happens in a war adds to how weary of it a civilization is. */
exports.POINTS = {
    /** The other declared it. */
    attacked: -30,
    /** A turn of one's own starts with units on the other's land. */
    abroad: 1,
    /** An attack of one's own failed. */
    attackFailed: 2,
    /** A unit was attacked, whoever won. */
    defended: 2,
    /** A unit was lost without a fight, or shot down to its last hit point, or a tile improvement was destroyed. */
    helpless: 1,
    /** A city was taken: a town of one citizen, or a larger one. */
    townLost: 16,
    cityLost: 17,
};
/** The points from which a war is felt, at each level: nothing below the first. */
const levelsFrom = [31, 61, 91, 121];
/** How weary `points` make a civilization, from 0 to 4. */
const levelOf = (points) => levelsFrom.filter((from) => points >= from).length;
exports.levelOf = levelOf;
/** The percent of each city's citizens a war makes unhappy, by its level, where the government minds a little or a lot. */
const unhappyPercent = {
    none: [0, 0, 0, 0, 0],
    low: [0, 25, 50, 50, 100],
    high: [0, 50, 100, 100, 100],
};
/** The percent a war the other side began makes happy, while there are fewer than no points against it. */
exports.RALLIED_PERCENT = 25;
/** The level at which a government whose people mind a lot falls. */
exports.FALLS_AT = 3;
/** The percent of a city's citizens `points` against one rival make unhappy: less than 0 for those they rally. */
const percentFrom = (points, weariness) => points < 0 ? -exports.RALLIED_PERCENT : unhappyPercent[weariness][(0, exports.levelOf)(points)];
exports.percentFrom = percentFrom;
/** What is left of `points` after a turn: they wear off while neither side is on the other's land, faster at peace. */
const afterTurn = (points, apart, atPeace) => {
    const left = points -
        (apart && (0, exports.levelOf)(points) > 0 ? 1 : 0) -
        (atPeace ? Math.sign(points) * Math.ceil(Math.abs(points) / 20) : 0);
    // (never minus nothing)
    return left === 0 ? 0 : left;
};
exports.afterTurn = afterTurn;
//# sourceMappingURL=points.js.map