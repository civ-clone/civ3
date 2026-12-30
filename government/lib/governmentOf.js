"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.governmentOf = void 0;
const governmentTable_1 = require("../governmentTable");
/** What the rules say of the government `player` has: Anarchy's, for a player with none yet. */
const governmentOf = (player, { playerGovernments }) => {
    try {
        return (0, governmentTable_1.governmentEntry)(playerGovernments.getByPlayer(player).current());
    }
    catch (e) {
        // Before the game has given them one, and for the barbarians.
        return (0, governmentTable_1.governmentEntry)(null);
    }
};
exports.governmentOf = governmentOf;
exports.default = exports.governmentOf;
//# sourceMappingURL=governmentOf.js.map