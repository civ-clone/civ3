"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MayEnterLand_1 = require("@civ-clone/base-diplomacy/Rules/MayEnterLand");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isHuman_1 = require("../../../difficulty/isHuman");
const trespassers_1 = require("../../lib/trespassers");
/**
 * Anybody may walk over a border, and breaks no peace by it. Whoever's land it is can tell them to leave. A computer
 *  player only sends over those who don't fight: its armies would take every short cut, and be ordered out each turn.
 */
const getRules = (game) => [
    new MayEnterLand_1.default('civ3-trespass:unit/may-enter-land/at-peace', new Effect_1.default((unit, tile) => (0, TileOwner_1.holderOf)(tile) !== null &&
        ((0, isHuman_1.default)(unit.player(), game.clients) || !(0, trespassers_1.isArmed)(unit, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=may-enter-land.js.map