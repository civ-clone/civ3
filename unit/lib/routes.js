"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayUseRoutesOn = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const letsThrough_1 = require("@civ-clone/base-deal-term-right-of-passage/letsThrough");
/**
 * Whether the roads and railroads on `tile` are any use to `player`'s units: those on somebody else's land aren't, at war
 *  or at peace, unless they've given them a right of passage.
 */
const mayUseRoutesOn = (game, player, tile) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return (holder === null || holder === player || (0, letsThrough_1.default)(game, holder, player));
};
exports.mayUseRoutesOn = mayUseRoutesOn;
exports.default = exports.mayUseRoutesOn;
//# sourceMappingURL=routes.js.map