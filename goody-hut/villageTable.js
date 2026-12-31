"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chancesAt = exports.chanceOfAnother = exports.villageTable = exports.MAP_RADIUS = exports.VILLAGE_BARBARIANS = exports.VILLAGE_GOLD = void 0;
/** How much gold a village gives. */
exports.VILLAGE_GOLD = 25;
/** How many barbarians come out of one. */
exports.VILLAGE_BARBARIANS = 3;
/** How far round it a village's map shows. */
exports.MAP_RADIUS = 5;
const chances = (city, advance, gold, settlers, map, warrior, barbarians) => ({ city, advance, gold, settlers, map, warrior, barbarians });
/** What villages hold at each level, from Chieftain to Sid. */
exports.villageTable = [
    chances(5, 35, 15, 15, 10, 10, 10),
    chances(10, 25, 10, 10, 10, 10, 25),
    chances(5, 20, 10, 10, 10, 10, 35),
    chances(5, 15, 10, 10, 10, 10, 40),
    chances(5, 10, 5, 5, 5, 5, 65),
    chances(0, 5, 5, 5, 5, 5, 75),
    chances(0, 0, 5, 0, 5, 5, 85),
    chances(0, 0, 0, 0, 5, 5, 90),
];
const forExplorers = {
    ...chances(10, 35, 15, 15, 10, 10, 0),
    abandoned: 5,
};
/** How likely something an add-on puts in villages is: as likely as Civilization III's own are, one with another. */
const chanceOfAnother = (own) => {
    const all = Object.values(own);
    return all.reduce((total, chance) => total + chance, 0) / all.length;
};
exports.chanceOfAnother = chanceOfAnother;
/**
 * What villages hold for a player at `level`. An Expansionist civilization finds what the level below does, and never
 *  barbarians.
 */
const chancesAt = (level, expansionist) => {
    const last = exports.villageTable.length - 1;
    if (!expansionist) {
        return exports.villageTable[Math.min(level, last)];
    }
    return level < 2
        ? forExplorers
        : { ...exports.villageTable[Math.min(level - 1, last)], barbarians: 0 };
};
exports.chancesAt = chancesAt;
//# sourceMappingURL=villageTable.js.map