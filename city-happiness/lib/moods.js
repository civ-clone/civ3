"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moodsOf = void 0;
const calculateCitizenState_1 = require("./calculateCitizenState");
const resisting_1 = require("../../culture/lib/resisting");
/** The mood of each of a city's citizens at work. Those who resist have none that counts, and are left out. */
const moodsOf = (city, yields, game) => {
    const moods = (0, calculateCitizenState_1.calculateCitizenState)(game.cityGrowth.getByCity(city), yields, game.specialists);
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