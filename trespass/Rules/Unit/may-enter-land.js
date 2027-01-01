"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MayEnterLand_1 = require("@civ-clone/base-diplomacy/Rules/MayEnterLand");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** Anybody may walk over a border, and breaks no peace by it. Whoever's land it is can tell them to leave. */
const getRules = () => [
    new MayEnterLand_1.default('civ3-trespass:unit/may-enter-land/at-peace', new Effect_1.default((unit, tile) => (0, TileOwner_1.holderOf)(tile) !== null)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=may-enter-land.js.map