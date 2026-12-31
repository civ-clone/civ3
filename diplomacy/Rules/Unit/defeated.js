"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const defeated_1 = require("@civ-clone/base-diplomacy/lib/rules/defeated");
const warCall_1 = require("../../lib/warCall");
const getRules = (dependencies, engine = Engine_1.instance) => [
    new Defeated_1.default('civ3-diplomacy:unit/defeated/fought', new Effect_1.default((loser, winner) => (0, warCall_1.markFought)(dependencies, winner.player(), loser.player()))),
    ...(0, defeated_1.default)('civ3-diplomacy', dependencies, engine),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map