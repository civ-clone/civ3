"use strict";
// What each level changes: the numbers of the rules file's difficulty levels (`DIFF`), in their order.
Object.defineProperty(exports, "__esModule", { value: true });
exports.levels = void 0;
const level = (bornContent, computerCost, startingDefenders, startingAttackers, startingSettlers, startingWorkers, freeUnits, freeUnitsPerCity, barbarianBonus, optimalCities, longestAnarchy, computerTrade) => ({
    bornContent,
    computerCost,
    startingDefenders,
    startingAttackers,
    startingSettlers,
    startingWorkers,
    freeUnits,
    freeUnitsPerCity,
    barbarianBonus,
    optimalCities,
    longestAnarchy,
    computerTrade,
});
exports.levels = [
    level(4, 20, 0, 0, 0, 0, 0, 0, 800, 100, 0, 110),
    level(3, 12, 0, 0, 0, 0, 0, 0, 400, 95, 0, 120),
    level(2, 10, 0, 0, 0, 0, 0, 0, 200, 90, 0, 130),
    level(2, 9, 2, 1, 0, 0, 4, 1, 100, 85, 4, 140),
    level(1, 8, 4, 2, 0, 1, 8, 2, 50, 80, 3, 150),
    level(1, 7, 6, 3, 1, 2, 12, 3, 25, 70, 2, 160),
    level(1, 6, 8, 4, 1, 2, 16, 4, 0, 60, 2, 170),
    level(1, 4, 12, 6, 2, 4, 24, 8, 0, 50, 1, 200),
];
exports.default = exports.levels;
//# sourceMappingURL=levels.js.map