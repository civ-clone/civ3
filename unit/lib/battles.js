"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wins = exports.attacks = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
/** How often a unit has done something this turn. Kept in a note, so that a save has it. */
const counted = (what) => {
    const keyFor = (unit) => (0, StrategyNote_1.generateKey)(`civ3-unit:${what}`, unit);
    return {
        add: (unit, game) => game.strategyNotes.replace(new StrategyNote_1.default(keyFor(unit), [
            game.turn.value(),
            counted(what).of(unit, game) + 1,
        ])),
        forget: (unit, { strategyNotes }) => {
            const note = strategyNotes.getByKey(keyFor(unit));
            if (note) {
                strategyNotes.unregister(note);
            }
        },
        of: (unit, game) => {
            var _a, _b;
            const [turn, count] = (_b = (_a = game.strategyNotes
                .getByKey(keyFor(unit))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : [0, 0];
            return turn === game.turn.value() ? count : 0;
        },
    };
};
/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
exports.attacks = counted('attacks'), exports.wins = counted('wins');
//# sourceMappingURL=battles.js.map