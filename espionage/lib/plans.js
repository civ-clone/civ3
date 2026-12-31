"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notePlans = exports.tilesInPlans = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const keyFor = (player) => (0, StrategyNote_1.generateKey)('civ3-espionage:plans', player);
/** Whose plans `player` stole this turn. */
const plansOf = (player, { strategyNotes, turn }) => {
    var _a, _b;
    const [on, ...rivals] = (_b = (_a = strategyNotes
        .getByKey(keyFor(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : [0];
    return on === turn.value() ? rivals : [];
};
/** The tiles of the units `player` knows of from plans stolen this turn, which are good until it ends. */
const tilesInPlans = (player, game) => plansOf(player, game).flatMap((rival) => game.units
    .getByPlayer(rival)
    .filter((unit) => !unit.destroyed())
    .map((unit) => unit.tile()));
exports.tilesInPlans = tilesInPlans;
/** Notes that `player` has `rival`'s plans, and what they show of the map. */
const notePlans = (player, rival, game) => {
    game.strategyNotes.replace(new StrategyNote_1.default(keyFor(player), [
        game.turn.value(),
        ...plansOf(player, game).filter((other) => other !== rival),
        rival,
    ]));
    const map = game.playerWorlds.getByPlayer(player);
    map.register(...new Set((0, exports.tilesInPlans)(player, game).filter((tile) => !map.includes(tile))));
};
exports.notePlans = notePlans;
//# sourceMappingURL=plans.js.map