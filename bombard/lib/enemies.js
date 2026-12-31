"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isEnemy = void 0;
const standing_1 = require("../../diplomacy/lib/standing");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** Whether `player` may fire on what is `other`'s: only what it's at war with, as the barbarians always are. */
const isEnemy = (player, other, { interactions }) => player !== other &&
    ((0, isBarbarian_1.default)(player) ||
        (0, isBarbarian_1.default)(other) ||
        (0, standing_1.atWar)({ interactionRegistry: interactions }, player, other));
exports.isEnemy = isEnemy;
exports.default = exports.isEnemy;
//# sourceMappingURL=enemies.js.map