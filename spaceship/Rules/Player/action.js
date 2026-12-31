"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PlayerActions_1 = require("../../PlayerActions");
const getRules = (game) => [
    new Action_1.default('civ3-spaceship:player/action/launch', new Criterion_1.default((player) => {
        const spaceship = game.spaceships.getActiveByPlayer(player);
        return (spaceship !== null &&
            spaceship.launched() === false &&
            spaceship.launchable());
    }), new Effect_1.default((player) => [
        new PlayerActions_1.LaunchSpaceship(player, game.spaceships.getActiveByPlayer(player)),
    ])),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map