"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rankOf = exports.promotionChances = exports.rankHitPoints = exports.ELITE = exports.VETERAN = exports.REGULAR = exports.CONSCRIPT = void 0;
const UnitImprovements_1 = require("../UnitImprovements");
exports.CONSCRIPT = 0;
exports.REGULAR = 1;
exports.VETERAN = 2;
exports.ELITE = 3;
/** The hit points of each rank, before a unit type's own extra ones. */
exports.rankHitPoints = [2, 3, 4, 5];
/** How often a win raises each rank to the next, before anything changes it: an elite is as high as they go. */
exports.promotionChances = [1 / 2, 1 / 4, 1 / 8, 0];
const rankOf = (unit, { unitImprovements }) => {
    const improvements = unitImprovements.getByUnit(unit), has = (Improvement) => improvements.some((improvement) => improvement instanceof Improvement);
    return has(UnitImprovements_1.Elite)
        ? exports.ELITE
        : has(UnitImprovements_1.Veteran)
            ? exports.VETERAN
            : has(UnitImprovements_1.Conscript)
                ? exports.CONSCRIPT
                : exports.REGULAR;
};
exports.rankOf = rankOf;
exports.default = exports.rankOf;
//# sourceMappingURL=rank.js.map