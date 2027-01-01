"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Bombardment_1 = require("../../Strategies/Bombardment");
const Guns_1 = require("../../Strategies/Guns");
const Leaders_1 = require("../../Strategies/Leaders");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Priority_2 = require("@civ-clone/core-strategy/Rules/Priority");
/** What bombards, and what leads or joins an army, is given its orders before anything asks whether it should move or fight. */
const getRules = () => [
    new Priority_2.default('civ3-computer-player:strategy/priority/bombardment', new Criterion_1.default((action, strategy) => strategy instanceof Bombardment_1.default || strategy instanceof Leaders_1.default), new Effect_1.default(() => new Priority_1.default(1000))),
    // Once it has nobody to fire on, and still before the rest.
    new Priority_2.default('civ3-computer-player:strategy/priority/guns', new Criterion_1.default((action, strategy) => strategy instanceof Guns_1.default), new Effect_1.default(() => new Priority_1.default(1001))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=bombardment.js.map