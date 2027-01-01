"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CityImprovements_1 = require("../../../city-improvement/CityImprovements");
const cancelSpaceship_1 = require("@civ-clone/base-spaceship/lib/cancelSpaceship");
const CityHeritage_1 = require("../../../culture/CityHeritage");
/** A civilization that loses its capital, or leaves it, loses its ship. Before the Palace is lost with the city. */
const getRules = (game) => {
    const isCapital = new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof CityImprovements_1.Palace));
    return [
        new Captured_1.default('civ3-spaceship:city/captured/ship-lost', new Priorities_1.High(), isCapital, new Effect_1.default((city, captor, owner) => (0, cancelSpaceship_1.default)(owner, game.spaceships))),
        new Destroyed_1.default('civ3-spaceship:city/destroyed/ship-lost', new Priorities_1.High(), isCapital, 
        // One destroyed as it is taken is its captor's by now, and was never their capital.
        new Criterion_1.default((city) => {
            var _a;
            return ((_a = game.extension(CityHeritage_1.cityHeritages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.takenOn()) !==
                game.turn.value();
        }), new Effect_1.default((city) => (0, cancelSpaceship_1.default)(city.player(), game.spaceships))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map