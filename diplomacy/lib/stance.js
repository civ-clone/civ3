"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stance = exports.stanceNumbers = void 0;
const stance_1 = require("@civ-clone/base-diplomacy/lib/stance");
const readers_1 = require("./readers");
exports.stanceNumbers = {
    fearWeight: (level) => (level === 0 ? 4 : 2),
    ultimatumTurn: 200,
    ultimatumCities: 4,
    topRanking: 7,
    nuclearTribute: 100,
    nuclearFear: 4,
    tributeDivisor: 32,
    tributeUnit: 50,
    tributeUnits: 20,
};
const stance = (dependencies, player, other, random = null, changeGovernment = null) => (0, stance_1.stance)(dependencies, (0, readers_1.default)(dependencies, other), exports.stanceNumbers, player, other, random, changeGovernment);
exports.stance = stance;
exports.default = exports.stance;
//# sourceMappingURL=stance.js.map