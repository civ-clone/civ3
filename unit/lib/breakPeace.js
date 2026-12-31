"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.breakPeace = exports.endPeace = exports.hasEnemy = void 0;
const Actions_1 = require("../Actions");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Never_1 = require("@civ-clone/core-diplomacy/Expiries/Never");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
/** Whether `action` has an enemy: an attack, a capture or a trespass at peace. */
const hasEnemy = (action) => typeof action.enemy === 'function';
exports.hasEnemy = hasEnemy;
// The actions that end a peace and leave no grudge behind.
const noGrudge = [
    Actions_1.SneakCaptureCity,
    Actions_1.SneakMove,
    Actions_1.SneakPillage,
];
/** Ends `attacker`'s peace with `victim`. Whether there was one. */
const endPeace = (attacker, victim, interactionRegistry) => {
    const peaceTreaties = interactionRegistry
        .getByPlayers(attacker, victim)
        .filter((interaction) => interaction instanceof Declarations_1.Peace && interaction.active());
    peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(attacker));
    return peaceTreaties.length > 0;
};
exports.endPeace = endPeace;
/** Ends `unit`'s owner's peace with `action`'s enemy, who holds a grudge if it was attacked. */
const breakPeace = (unit, action, interactionRegistry, ruleRegistry) => {
    const enemy = action.enemy(), wasPeace = (0, exports.endPeace)(unit.player(), enemy, interactionRegistry);
    if (wasPeace &&
        !noGrudge.some((ActionType) => action instanceof ActionType) &&
        !(0, holds_1.hasVendetta)(enemy, unit.player(), interactionRegistry)) {
        interactionRegistry.register(new Declarations_1.Vendetta(enemy, unit.player(), new Never_1.default(), ruleRegistry));
    }
};
exports.breakPeace = breakPeace;
exports.default = exports.breakPeace;
//# sourceMappingURL=breakPeace.js.map