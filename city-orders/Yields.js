"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropagandaUnhappiness = exports.DraftUnhappiness = exports.HurryUnhappiness = void 0;
const Unhappiness_1 = require("@civ-clone/base-city-yield-unhappiness/Unhappiness");
/** Citizens unhappy that others were spent on hurrying what their city builds. */
class HurryUnhappiness extends Unhappiness_1.Unhappiness {
}
exports.HurryUnhappiness = HurryUnhappiness;
/** Citizens unhappy that others were drafted. */
class DraftUnhappiness extends Unhappiness_1.Unhappiness {
}
exports.DraftUnhappiness = DraftUnhappiness;
/** Citizens unhappy that they aren't the people of a rival whose propaganda they listened to. */
class PropagandaUnhappiness extends Unhappiness_1.Unhappiness {
}
exports.PropagandaUnhappiness = PropagandaUnhappiness;
//# sourceMappingURL=Yields.js.map