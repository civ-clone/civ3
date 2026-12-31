"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CityImprovements_1 = require("../../CityImprovements");
/** A player's first city has a Palace, and so has the first after losing every other. */
const getRules = ({ cityImprovements, rules, }) => [
    new Created_1.default('civ3-city-improvement:city/created/palace', new Criterion_1.default((city) => !cityImprovements
        .filter((improvement) => improvement instanceof CityImprovements_1.Palace)
        .some((palace) => palace.city().player() === city.player() &&
        !palace.city().destroyed())), new Effect_1.default((city) => cityImprovements.register(new CityImprovements_1.Palace(city, rules)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map