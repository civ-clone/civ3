"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const raze_1 = require("../../lib/raze");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
/** After all else a capture does. */
const LAST = 4000;
/** Whether to keep a city just taken: a person is asked, and a computer player decides. */
const getRules = (game) => [
    new Captured_1.default('civ3-city-orders:city/captured/keep-or-raze', new Priority_1.default(LAST), new Criterion_1.default((city, player, loser, cause) => !(0, Revolt_1.isRevolt)(cause) && !(0, isBarbarian_1.default)(player)), new Effect_1.default((city, player, loser) => {
        // One destroyed in its capture is no longer there to ask about.
        if (city.destroyed()) {
            return;
        }
        if ((0, isHuman_1.default)(player, game.clients)) {
            (0, raze_1.askToRaze)(city, player, loser, game).catch(console.error);
        }
        else if ((0, raze_1.wouldRaze)(city, player, loser, game)) {
            (0, raze_1.raze)(city, game);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map