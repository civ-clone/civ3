"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.breakPeace = exports.hasEnemy = void 0;
const Actions_1 = require("../Actions");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const Never_1 = require("@civ-clone/core-diplomacy/Expiries/Never");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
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
/** Ends `unit`'s owner's peace with `action`'s enemy, who holds a grudge if it was attacked. */
const breakPeace = (unit, action, interactionRegistry, ruleRegistry, unitRegistry = UnitRegistry_1.instance) => {
    const enemy = action.enemy(), peaceTreaties = interactionRegistry
        .getByPlayers(unit.player(), enemy)
        .filter((interaction) => interaction instanceof Declarations_1.Peace && interaction.active());
    peaceTreaties.forEach((peaceTreaty) => peaceTreaty.expire(unit.player()));
    if (peaceTreaties.length > 0 &&
        !noGrudge.some((ActionType) => action instanceof ActionType) &&
        // A nuclear unit sent at a tile with none of the enemy's units on it attacks nobody.
        !(action instanceof Actions_1.SneakNuclearAttack &&
            !unitRegistry
                .getByTile(action.to())
                .some((target) => target.player() === enemy)) &&
        !(0, holds_1.hasVendetta)(enemy, unit.player(), interactionRegistry)) {
        interactionRegistry.register(new Declarations_1.Vendetta(enemy, unit.player(), new Never_1.default(), ruleRegistry));
    }
};
exports.breakPeace = breakPeace;
exports.default = exports.breakPeace;
//# sourceMappingURL=breakPeace.js.map