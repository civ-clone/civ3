"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Actions_1 = require("../../../unit/Actions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const given_1 = require("../../lib/given");
/** A unit disbanded in a city adds what its order says to what the city builds. */
const getRules = (game) => [
    new Moved_1.default('civ3-city-orders:unit/moved/disband-production', new Criterion_1.default((unit, action) => action instanceof Actions_1.Disband &&
        action.production() !== null &&
        game.cities.getByTile(action.from()) !== null), new Effect_1.default((unit, action) => (0, given_1.giveShields)(game.cities.getByTile(action.from()), action.production(), 'Disband', game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map