"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.CELEBRATING_SIZE = void 0;
const moods_1 = require("../../lib/moods");
const calculateCitizenState_1 = require("../../lib/calculateCitizenState");
const CelebrateLeader_1 = require("@civ-clone/core-city-happiness/Rules/CelebrateLeader");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const resisting_1 = require("../../../culture/lib/resisting");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** The smallest city that celebrates. */
exports.CELEBRATING_SIZE = 6;
/** "We Love the King Day": nobody unhappy, at least as many happy as content, and nobody going hungry. */
const getRules = (game) => [
    new CelebrateLeader_1.default('civ3-city-happiness:city/celebrate-leader', new Criterion_1.default((city) => game.cityGrowth.getByCity(city).size() >= exports.CELEBRATING_SIZE &&
        (0, resisting_1.default)(city, game) === 0), new Effect_1.default((city, yields = city.yields()) => {
        const [unhappy, content, happy] = (0, calculateCitizenState_1.citizenSummary)((0, moods_1.moodsOf)(city, yields, game));
        return (unhappy === 0 && happy >= content && (0, reduceYields_1.reduceYield)(yields, Yields_1.Food) >= 0);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=celebrate-leader.js.map