"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isInTheWay = void 0;
const enemies_1 = require("../../bombard/lib/enemies");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
/**
 * Whether `unit`, on a tile of `player`'s, keeps their city from working it: only one of somebody they're at war with, as
 *  anybody else may cross their land, and not a submarine they haven't found, which would show it was there.
 */
const isInTheWay = (unit, player, interactions, rules) => (0, enemies_1.default)(player, unit.player(), { interactions }) &&
    (0, seen_1.isSeenBy)(unit, player, rules);
exports.isInTheWay = isInTheWay;
exports.default = exports.isInTheWay;
//# sourceMappingURL=inTheWay.js.map