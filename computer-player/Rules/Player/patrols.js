"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Patrolling_1 = require("../../../bombard/Patrolling");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isHuman_1 = require("../../../difficulty/isHuman");
/** A computer player's aircraft on air superiority come off it each turn, to be given orders again. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-computer-player:player/turn-start/patrols', 
    // Once they have their moves back.
    new Priorities_1.Low(), new Effect_1.default((player) => {
        if ((0, isHuman_1.default)(player, game.clients)) {
            return;
        }
        game.units.getByPlayer(player).forEach((unit) => {
            if (unit.busy() instanceof Patrolling_1.default) {
                unit.setBusy();
                unit.setActive();
            }
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=patrols.js.map