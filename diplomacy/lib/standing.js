"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ranking = exports.republican = exports.mood = exports.leadership = exports.nukes = exports.rankedFirst = exports.presenceOn = exports.presence = exports.power = exports.landMassesOf = exports.haveMet = exports.gold = exports.cityCount = exports.atWar = exports.atPeace = void 0;
const LeaderScale_1 = require("@civ-clone/core-civilization/LeaderScale");
const Governments_1 = require("../../government/Governments");
const standing_1 = require("@civ-clone/base-diplomacy/lib/standing");
const Detonates_1 = require("@civ-clone/base-unit-trait-detonates/Detonates");
const civilizationTable_1 = require("../../civilization/civilizationTable");
const playerPlace_1 = require("@civ-clone/base-leader-personality/lib/playerPlace");
var standing_2 = require("@civ-clone/base-diplomacy/lib/standing");
Object.defineProperty(exports, "atPeace", { enumerable: true, get: function () { return standing_2.atPeace; } });
Object.defineProperty(exports, "atWar", { enumerable: true, get: function () { return standing_2.atWar; } });
Object.defineProperty(exports, "cityCount", { enumerable: true, get: function () { return standing_2.cityCount; } });
Object.defineProperty(exports, "gold", { enumerable: true, get: function () { return standing_2.gold; } });
Object.defineProperty(exports, "haveMet", { enumerable: true, get: function () { return standing_2.haveMet; } });
Object.defineProperty(exports, "landMassesOf", { enumerable: true, get: function () { return standing_2.landMassesOf; } });
Object.defineProperty(exports, "power", { enumerable: true, get: function () { return standing_2.power; } });
Object.defineProperty(exports, "presence", { enumerable: true, get: function () { return standing_2.presence; } });
Object.defineProperty(exports, "presenceOn", { enumerable: true, get: function () { return standing_2.presenceOn; } });
Object.defineProperty(exports, "rankedFirst", { enumerable: true, get: function () { return standing_2.rankedFirst; } });
const nukes = (dependencies, player) => (0, standing_1.unitCount)(dependencies, player, (unit) => unit.hasTrait(Detonates_1.default));
exports.nukes = nukes;
/**
 * How ready `player`'s leader is to fight, from 2, the readiest, to -2: what the rules say of its civilization, or for one
 *  they don't list, or whose leader has been given a place of its own, that leader's.
 */
const leadership = (dependencies, player) => {
    var _a, _b;
    const listed = (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.sourceClass())) === null || _b === void 0 ? void 0 : _b.aggression, place = (0, playerPlace_1.roundedPlayerPlace)(dependencies.traitRegistry, player, LeaderScale_1.AggressionScale);
    return listed !== undefined && Math.sign(listed) === place
        ? listed
        : place * 2;
};
exports.leadership = leadership;
const mood = (dependencies, player) => (0, playerPlace_1.roundedPlayerPlace)(dependencies.traitRegistry, player, LeaderScale_1.AggressionScale);
exports.mood = mood;
const republican = (dependencies, player) => (0, standing_1.governedBy)(dependencies, player, Governments_1.Republic, Governments_1.Democracy);
exports.republican = republican;
const ranking = (dependencies, player) => (0, standing_1.rankFromTop)(dependencies, player, 7);
exports.ranking = ranking;
//# sourceMappingURL=standing.js.map