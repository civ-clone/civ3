"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Volcano = exports.FloodPlain = exports.Sea = exports.Coast = void 0;
const Types_1 = require("@civ-clone/core-terrain/Types");
const Water_1 = require("@civ-clone/core-terrain/Types/Water");
// The terrains Civilization III has that neither Civilization nor Civilization II does.
/** Water beside the land. */
class Coast extends Water_1.Water {
}
exports.Coast = Coast;
/** Water a little way out, between the Coast and the Ocean. */
class Sea extends Water_1.Water {
}
exports.Sea = Sea;
/** Desert beside a river. */
class FloodPlain extends Types_1.Land {
}
exports.FloodPlain = FloodPlain;
/** A mountain that may erupt. A city disaster has the name too, so it saves under one of its own. */
class Volcano extends Types_1.Land {
}
exports.Volcano = Volcano;
Volcano.type = 'VolcanoTerrain';
//# sourceMappingURL=NewTerrains.js.map