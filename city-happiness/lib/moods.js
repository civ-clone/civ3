"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moodsOf = void 0;
const calculateCitizenState_1 = require("./calculateCitizenState");
const Yields_1 = require("../Yields");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const resisting_1 = require("../../culture/lib/resisting");
/** The mood of each of a city's citizens at work. Those who resist have none that counts, and are left out. */
const moodsOf = (city, yields, game) => {
    const cityGrowth = game.cityGrowth.getByCity(city), 
    // Unhappiness that finds nobody left to make unhappy is still to be made up for before anybody is happy.
    beyond = (0, reduceYields_1.reduceYield)(yields, Yields_1.Unhappiness) - cityGrowth.size(), moods = (0, calculateCitizenState_1.calculateCitizenState)(cityGrowth, beyond > 0 ? [...yields, new Yields_1.Happiness(-beyond)] : yields, game.specialists);
    let left = (0, resisting_1.default)(city, game);
    [calculateCitizenState_1.CitizenState.Content, calculateCitizenState_1.CitizenState.Unhappy, calculateCitizenState_1.CitizenState.Happy].forEach((mood) => {
        while (left > 0 && moods.includes(mood)) {
            moods.splice(moods.lastIndexOf(mood), 1);
            left--;
        }
    });
    return moods;
};
exports.moodsOf = moodsOf;
exports.default = exports.moodsOf;
//# sourceMappingURL=moods.js.map