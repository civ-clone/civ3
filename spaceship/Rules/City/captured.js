"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CityImprovements_1 = require("../../../city-improvement/CityImprovements");
const cancelSpaceship_1 = require("@civ-clone/base-spaceship/lib/cancelSpaceship");
/** A civilization that loses its capital loses its ship. Before the Palace is lost with the city. */
const getRules = (game) => [
    new Captured_1.default('civ3-spaceship:city/captured/ship-lost', new Priorities_1.High(), new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof CityImprovements_1.Palace)), new Effect_1.default((city, captor, owner) => (0, cancelSpaceship_1.default)(owner, game.spaceships))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map