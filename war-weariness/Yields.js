"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WarHappiness = exports.WarUnhappiness = void 0;
const LuxuryHappiness_1 = require("@civ-clone/base-city-yield-luxury-happiness/LuxuryHappiness");
const Unhappiness_1 = require("@civ-clone/base-city-yield-unhappiness/Unhappiness");
/** Citizens unhappy with a war. */
class WarUnhappiness extends Unhappiness_1.Unhappiness {
}
exports.WarUnhappiness = WarUnhappiness;
/** Citizens rallied by a war somebody else began: each a happy face, as a luxury makes. */
class WarHappiness extends LuxuryHappiness_1.LuxuryHappiness {
}
exports.WarHappiness = WarHappiness;
//# sourceMappingURL=Yields.js.map