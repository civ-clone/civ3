"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const cancelSpaceship_1 = require("@civ-clone/base-spaceship/lib/cancelSpaceship");
const getRules = (game) => [
    new Defeated_1.default('civ3-spaceship:player/defeated/ship-lost', new Effect_1.default((player) => (0, cancelSpaceship_1.default)(player, game.spaceships))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map