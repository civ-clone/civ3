"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const CityImprovements_1 = require("@civ-clone/library-city/CityImprovements");
const hasPalace = (city, game) => game.cityImprovements
    .getByCity(city)
    .some((improvement) => improvement instanceof CityImprovements_1.Palace);
/** Has `loser` rule from the largest city they have left, if `city` was their capital. */
const moveCapital = (city, loser, game) => {
    const left = game.cities
        .getByPlayer(loser)
        .filter((other) => other !== city && !other.destroyed());
    if (left.length === 0 || left.some((other) => hasPalace(other, game))) {
        return;
    }
    const size = (other) => game.cityGrowth.getByCity(other).size();
    new CityImprovements_1.Palace(left.reduce((largest, other) => size(other) > size(largest) ? other : largest), game.rules);
};
/** A civilization that loses its capital rules from its largest city left, where a Palace stands at once. */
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