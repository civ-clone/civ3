"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.barbarianPlayer = void 0;
const barbarianPlayer_1 = require("@civ-clone/base-barbarians/lib/barbarianPlayer");
const Governments_1 = require("../../government/Governments");
/**
 * The barbarian player, made at the first spawn, so that nobody takes an empty turn before the barbarians are due. It is
 *  in Anarchy, which it never leaves: no taxes, no science and no upkeep, and production as usual.
 */
const barbarianPlayer = (game, world) => (0, barbarianPlayer_1.default)(game, world, {
    government: Governments_1.Anarchy,
});
exports.barbarianPlayer = barbarianPlayer;
exports.default = exports.barbarianPlayer;
//# sourceMappingURL=barbarianPlayer.js.map