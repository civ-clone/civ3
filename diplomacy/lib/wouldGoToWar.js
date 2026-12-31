"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wouldGoToWar = void 0;
const war_1 = require("./war");
const wouldGoToWar_1 = require("@civ-clone/base-diplomacy/lib/wouldGoToWar");
const attitude_1 = require("./attitude");
const standing_1 = require("./standing");
const readers_1 = require("./readers");
/**
 * Whether computer player `player` would go to war with computer player `other`, or carry on with the one they are at.
 *  Where Civilization's would, but for this: it starts none with somebody it signed a peace with lately, nor with one it
 *  isn't stronger than, by more the better it likes them; and after `LONG_WAR` turns it has had enough
 *  of one it isn't winning easily.
 */
const wouldGoToWar = (dependencies, player, other) => {
    const levelToward = (player) => { var _a, _b; return (0, attitude_1.attitudeLevel)((_b = (_a = dependencies.attitude) === null || _a === void 0 ? void 0 : _a.call(dependencies, player, other)) !== null && _b !== void 0 ? _b : 0); }, reading = (0, readers_1.default)(dependencies, other), lasted = (0, war_1.turnsAtWar)(dependencies, player, other), isStronger = (times) => (0, standing_1.power)(dependencies, player) >= times * (0, standing_1.power)(dependencies, other);
    if (lasted === null
        ? (0, war_1.peaceHolds)(dependencies, player, other) ||
            !isStronger(war_1.STRONG_ENOUGH_TO_START[levelToward(player)])
        : lasted >= war_1.LONG_WAR && !isStronger(war_1.STRONG_ENOUGH_TO_CARRY_ON)) {
        return false;
    }
    return (0, wouldGoToWar_1.wouldGoToWar)(dependencies, reading, 4, player, other);
};
exports.wouldGoToWar = wouldGoToWar;
exports.default = exports.wouldGoToWar;
//# sourceMappingURL=wouldGoToWar.js.map