"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CivilEngineer = exports.Policeman = exports.TaxCollector = exports.Scientist = exports.Entertainer = void 0;
const Specialist_1 = require("@civ-clone/core-city/Specialist");
var Specialists_1 = require("@civ-clone/library-city/Specialists");
Object.defineProperty(exports, "Entertainer", { enumerable: true, get: function () { return Specialists_1.Entertainer; } });
Object.defineProperty(exports, "Scientist", { enumerable: true, get: function () { return Specialists_1.Scientist; } });
Object.defineProperty(exports, "TaxCollector", { enumerable: true, get: function () { return Specialists_1.TaxCollector; } });
/** Wins back some of what a city loses to corruption and waste. */
class Policeman extends Specialist_1.default {
}
exports.Policeman = Policeman;
/** Works on the city's buildings and Wonders. */
class CivilEngineer extends Specialist_1.default {
}
exports.CivilEngineer = CivilEngineer;
//# sourceMappingURL=Specialists.js.map