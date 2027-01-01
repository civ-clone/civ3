"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.noteRanOut = exports.ranOutOf = exports.knowsOf = exports.keeperOf = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const colonies_1 = require("../../colonies/lib/colonies");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const resourceTable_1 = require("../resourceTable");
const keyFor = (player) => (0, StrategyNote_1.generateKey)('civ3-resources:ran-out', player);
/** The player whose what lies on `tile` is: whoever's land or colony it's in. */
const keeperOf = (tile, game) => { var _a, _b, _c; return (_c = (_a = (0, TileOwner_1.holderOf)(tile)) !== null && _a !== void 0 ? _a : (_b = (0, colonies_1.colonyOn)(tile, game)) === null || _b === void 0 ? void 0 : _b.player()) !== null && _c !== void 0 ? _c : null; };
exports.keeperOf = keeperOf;
/** Whether `player` can make out `resource`. */
const knowsOf = (player, resource, { playerResearch }) => {
    var _a;
    const revealedBy = (_a = resourceTable_1.resourceTable.find((entry) => entry.resource === resource)) === null || _a === void 0 ? void 0 : _a.revealedBy;
    return (revealedBy === undefined ||
        playerResearch.getByPlayer(player).completed(revealedBy));
};
exports.knowsOf = knowsOf;
/** Every deposit of `player`'s that has run out while they knew of it, the earliest first. */
const ranOutOf = (player, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(keyFor(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : []; };
exports.ranOutOf = ranOutOf;
/** Keeps in mind, and in a save, that the `resource` on `tile` has run out, for whoever had it and knew of it. */
const noteRanOut = (resource, tile, game) => {
    const player = (0, exports.keeperOf)(tile, game);
    if (player === null || !(0, exports.knowsOf)(player, resource, game)) {
        return;
    }
    game.strategyNotes.replace(new StrategyNote_1.default(keyFor(player), [
        ...(0, exports.ranOutOf)(player, game),
        { resource: resource.name, turn: game.turn.value() },
    ]));
};
exports.noteRanOut = noteRanOut;
//# sourceMappingURL=ranOut.js.map