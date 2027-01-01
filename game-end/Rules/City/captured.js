"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const CityImprovements_1 = require("@civ-clone/library-city/CityImprovements");
const flips_1 = require("../../../culture/lib/flips");
const newCapital_1 = require("../../../city-improvement/lib/newCapital");
/** Has `loser` rule from another city (`newCapital`), if losing `city` leaves them with no capital. */
const moveCapital = (city, loser, game) => {
    if ((0, flips_1.capitalOf)(loser, game) !== null) {
        return;
    }
    const capital = (0, newCapital_1.newCapital)(loser, game, city);
    if (capital === null) {
        return;
    }
    new CityImprovements_1.Palace(capital, game.rules);
    game.engine.emit('palace:moved', loser, capital, city);
};
/** A civilization that loses its capital rules from another, where a Palace stands at once, for nothing. */
const getRules = (game) => [
    new Captured_1.default('civ3-game-end:city/captured/new-capital', 
    // Once the captured city has lost its own.
    new Low_1.default(), new Effect_1.default((city, captor, loser) => moveCapital(city, loser, game))),
    // The same for one abandoned, or destroyed.
    new Lost_1.default('civ3-game-end:city/lost/new-capital', new Low_1.default(), new Criterion_1.default((city, player, by, cause, destroyed) => destroyed), new Effect_1.default((city, player) => moveCapital(city, player, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map