"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RadarTower = exports.Outpost = exports.Airfield = void 0;
const Structure_1 = require("./Structure");
/** Aircraft fly from it, as they do from a city. */
class Airfield extends Structure_1.default {
}
exports.Airfield = Airfield;
/** Sees further than a unit standing there. */
class Outpost extends Structure_1.default {
}
exports.Outpost = Outpost;
/** Helps its player's units near it in battle. */
class RadarTower extends Structure_1.default {
}
exports.RadarTower = RadarTower;
//# sourceMappingURL=Structures.js.map