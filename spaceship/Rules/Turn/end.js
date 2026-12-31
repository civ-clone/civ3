"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const landFirstArrival_1 = require("@civ-clone/base-spaceship/lib/landFirstArrival");
/** The ship launched this turn arrives, before any other way the game could end. */
const getRules = (game) => [
    new End_1.default('civ3-spaceship:turn/end/arrival', new Priorities_1.High(), new Effect_1.default(() => {
        (0, landFirstArrival_1.default)(game.players, game.spaceships);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map