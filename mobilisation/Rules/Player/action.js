"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const PlayerActions_1 = require("../../PlayerActions");
const mobilise_1 = require("../../lib/mobilise");
const getRules = (game) => [
    new Action_1.default('civ3-mobilisation:player/action/mobilise', new Priorities_1.Low(), new Criterion_1.default((player) => (0, mobilise_1.canMobilise)(player, game)), new Effect_1.default((player) => [
        new PlayerActions_1.Mobilise(player, player),
    ])),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map