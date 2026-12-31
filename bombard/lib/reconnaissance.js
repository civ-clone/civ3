"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canReconnoitre = exports.noteReconnaissance = exports.reconnoitred = exports.RECONNAISSANCE_SIGHT = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const aircraft_1 = require("./aircraft");
const steps_1 = require("../../unit/lib/steps");
const unitTable_1 = require("../../unit/unitTable");
/** How far, in tiles, an aircraft sees from over a tile. No source has the number: it is mine. */
exports.RECONNAISSANCE_SIGHT = 2;
const keyFor = (player) => (0, StrategyNote_1.generateKey)('civ3-bombard:reconnaissance', player);
/** Where `player`'s aircraft have looked this turn, which it still knows of until the turn ends. */
const reconnoitred = (player, { strategyNotes, turn }) => {
    var _a, _b;
    const [on, ...tiles] = (_b = (_a = strategyNotes
        .getByKey(keyFor(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : [0];
    return on === turn.value() ? tiles : [];
};
exports.reconnoitred = reconnoitred;
/** Notes that one of `player`'s aircraft has looked at `tile`. */
const noteReconnaissance = (player, tile, game) => game.strategyNotes.replace(new StrategyNote_1.default(keyFor(player), [
    game.turn.value(),
    ...(0, exports.reconnoitred)(player, game),
    tile,
]));
exports.noteReconnaissance = noteReconnaissance;
/** Whether `unit` can be sent to look at `tile`. */
const canReconnoitre = (unit, tile) => {
    var _a, _b;
    return (0, aircraft_1.isAircraft)(unit) &&
        tile !== unit.tile() &&
        (0, steps_1.default)(unit.tile(), tile) <= ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.operationalRange) !== null && _b !== void 0 ? _b : 0);
};
exports.canReconnoitre = canReconnoitre;
//# sourceMappingURL=reconnaissance.js.map