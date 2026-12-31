"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readers = void 0;
const standing_1 = require("./standing");
const attitude_1 = require("./attitude");
const isHuman_1 = require("../../difficulty/isHuman");
const level_1 = require("../../difficulty/level");
const moods = {
    gracious: -2,
    polite: -1,
    cautious: 0,
    annoyed: 1,
    furious: 2,
};
// What `base-diplomacy` reads about Civilization's content: the human, Nuclear units, Aggressive and Friendly leaders,
//  the Republic's and Democracy's Senate, and the difficulty level.
//
// Its mood is how it feels about `toward`, where that's known: the colder, the readier to fight, as an aggressive leader
//  is in Civ1.
const readers = (dependencies, toward = null) => ({
    isHuman: (player) => (0, isHuman_1.default)(player, dependencies.clientRegistry),
    nuclear: (player) => (0, standing_1.nukes)(dependencies, player),
    mood: (player) => toward === null || dependencies.attitude === undefined
        ? (0, standing_1.mood)(dependencies, player)
        : moods[(0, attitude_1.attitudeLevel)(dependencies.attitude(player, toward))],
    hasSenate: (player) => (0, standing_1.republican)(dependencies, player),
    level: () => (0, level_1.levelOf)(dependencies.gameDifficultyRegistry),
});
exports.readers = readers;
exports.default = exports.readers;
//# sourceMappingURL=readers.js.map