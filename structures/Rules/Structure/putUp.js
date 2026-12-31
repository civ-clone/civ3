"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Structures_1 = require("../../Structures");
const PutUp_1 = require("../PutUp");
const structures_1 = require("../../lib/structures");
/** An Outpost shows its player the land about it. */
const getRules = (game) => [
    new PutUp_1.default('civ3-structures:structure/put-up/outpost-sees', new Criterion_1.default((structure) => structure instanceof Structures_1.Outpost), new Effect_1.default((structure) => game.playerWorlds
        .getByPlayer(structure.player())
        .register(...structure
        .tile()
        .getSurroundingArea((0, structures_1.outpostSight)(structure.tile()))
        .entries()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=putUp.js.map