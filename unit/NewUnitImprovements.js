"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Elite = exports.Conscript = exports.Victorious = void 0;
const UnitImprovement_1 = require("@civ-clone/core-unit-improvement/UnitImprovement");
const Promotion_1 = require("@civ-clone/core-unit-promotion/Promotion");
/** Carried by an army that has won a battle, which some small Wonders need. */
class Victorious extends UnitImprovement_1.default {
}
exports.Victorious = Victorious;
/** The rank of a unit drafted, or found in a village: below the regular one it would otherwise have. */
class Conscript extends UnitImprovement_1.default {
}
exports.Conscript = Conscript;
/** The rank above a veteran's, which only fighting earns. */
class Elite extends Promotion_1.default {
}
exports.Elite = Elite;
//# sourceMappingURL=NewUnitImprovements.js.map