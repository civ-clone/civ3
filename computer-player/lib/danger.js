"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDangerous = void 0;
const enemies_1 = require("../../bombard/lib/enemies");
/** Whether an enemy of `player`'s, or the barbarians, are on `tile` or next to it: no place to send workers to. */
const isDangerous = (player, tile, game) => [tile, ...tile.getNeighbours()].some((near) => game.units
    .getByTile(near)
    .some((unit) => (0, enemies_1.default)(player, unit.player(), game)));
exports.isDangerous = isDangerous;
exports.default = exports.isDangerous;
//# sourceMappingURL=danger.js.map