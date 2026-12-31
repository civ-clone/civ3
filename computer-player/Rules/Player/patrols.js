"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Patrolling_1 = require("../../../bombard/Patrolling");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const aircraft_1 = require("../../../bombard/lib/aircraft");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isHuman_1 = require("../../../difficulty/isHuman");
/** A computer player's aircraft on air superiority, or aboard a carrier, are given orders again each turn. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-computer-player:player/turn-start/patrols', 
    // Once they have their moves back.
    new Priorities_1.Low(), new Effect_1.default((player) => {
        if ((0, isHuman_1.default)(player, game.clients)) {
            return;
        }
        game.units.getByPlayer(player).forEach((unit) => {
            const busy = unit.busy();
            if (busy instanceof Patrolling_1.default ||
                (busy instanceof Stowed_1.default && (0, aircraft_1.isAircraft)(unit))) {
                unit.setBusy();
                unit.setActive();
            }
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=patrols.js.map