"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const borders_1 = require("../../lib/borders");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
/** Borders move once a turn, by the culture every city has gathered. */
const getRules = (game) => [
    new Start_1.default('civ3-culture:turn/start/borders', new Effect_1.default(() => (0, borders_1.drawBorders)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map