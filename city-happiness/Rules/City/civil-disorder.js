"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const calculateCitizenState_1 = require("../../lib/calculateCitizenState");
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const getRules = ({ cityGrowth, specialists, }) => [
    new CivilDisorder_1.default('civ3-city-happiness:city/civil-disorder', new Effect_1.default((city, yields = city.yields()) => {
        const [unhappy, , happy] = (0, calculateCitizenState_1.citizenSummary)((0, calculateCitizenState_1.calculateCitizenState)(cityGrowth.getByCity(city), yields, specialists));
        return unhappy > happy;
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=civil-disorder.js.map