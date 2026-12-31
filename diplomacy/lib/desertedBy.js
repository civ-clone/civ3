"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.desertedBy = void 0;
const allies_1 = require("@civ-clone/base-deal-term-alliance-against/allies");
const protection_1 = require("./protection");
const protectors_1 = require("@civ-clone/base-deal-term-mutual-protection/protectors");
/**
 * Whom `player` would break an agreement with by making peace with `enemy`: each it is allied with against them, and each
 *  it was called on to help against them, under a pact that still runs.
 */
const desertedBy = (game, player, enemy) => [
    ...new Set([
        ...(0, allies_1.alliancesAgainst)(game, player, enemy).map((agreement) => agreement.players().find((one) => one !== player)),
        ...(0, protection_1.helpedAgainst)(game, player, enemy).filter((helped) => (0, protectors_1.protects)(game, player, helped)),
    ]),
];
exports.desertedBy = desertedBy;
exports.default = exports.desertedBy;
//# sourceMappingURL=desertedBy.js.map